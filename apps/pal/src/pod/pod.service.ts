import {
  ConflictException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { randomDigits } from "@repo/ts-utils/random";
import { isMongoId } from "class-validator";
import { Model } from "mongoose";

import { CharacterService } from "src/character";
import { errCodes } from "src/common";
import {
  ApprovalStatus,
  MemberRole,
  MemberStatus,
  PodMember,
  PodMemberDocument,
} from "src/pod-member/entities/pod-member.entity";
import { VirtualDeviceService } from "src/virtual-device";

import { buildMongooseQuery } from "../lib/mongoose-helper";
import { CreatePodDto } from "./dto/create-pod.dto";
import { ListPodQuery } from "./dto/list-pod.dto";
import { UpdatePodDto } from "./dto/update-pod.dto";
import { Pod, PodDocument } from "./entities/pod.entity";

const MAX_RETRIES = 10;

@Injectable()
export class PodService {
  constructor(
    @InjectModel(Pod.name)
    private readonly podModel: Model<PodDocument>,
    private readonly virtualDeviceService: VirtualDeviceService,
    @InjectModel(PodMember.name)
    private readonly podMemberModel: Model<PodMemberDocument>,
    private readonly characterService: CharacterService,
  ) {}

  async create(createDto: CreatePodDto): Promise<PodDocument> {
    // 校验ownerId是否存在
    const owner = await this.virtualDeviceService.get(createDto.owner);
    if (!owner) {
      throw new NotFoundException({
        code: errCodes.VIRTUAL_DEVICE_NOT_FOUND,
        message: `Virtual device ${owner} not found.`,
        details: [
          {
            field: "ownerId",
            message: `Virtual device ${createDto.owner} not found.`,
          },
        ],
      });
    }
    let pod: PodDocument;
    let attempts = 0;
    const baseData = {
      ...createDto,
      owner: owner.id,
    };
    while (attempts < MAX_RETRIES) {
      try {
        const digitalId = randomDigits(8);
        pod = new this.podModel({
          ...baseData,
          digitalId,
          memberThumbnail: owner.avatar ? [owner.avatar] : [],
        });
        await pod.save();
        break;
      } catch (error: any) {
        if (error.code === 11000) {
          attempts++;
          console.warn("Duplicate digitalId detected, retrying...");
          if (attempts === MAX_RETRIES) {
            throw new ConflictException({
              code: errCodes.POD_DIGITAL_ID_DUPLICATE,
              message: `Failed to create pod after ${MAX_RETRIES} attempts due to duplicate digitalId.`,
              details: [
                {
                  field: "digitalId",
                  message: `Failed to create pod after ${MAX_RETRIES} attempts due to duplicate digitalId.`,
                },
              ],
            });
          }
          continue;
        }
        throw error;
      }
    }

    if (!pod) {
      throw new ConflictException({
        code: errCodes.POD_DIGITAL_ID_DUPLICATE,
        message: `Failed to create pod after ${MAX_RETRIES} attempts due to duplicate digitalId.`,
        details: [
          {
            field: "digitalId",
            message: `Failed to create pod after ${MAX_RETRIES} attempts due to duplicate digitalId.`,
          },
        ],
      });
    }

    // 创建泡泡屋时同时给拥有者创建一条成员数据，role为OWNER, status=JOINED
    const podMember = new this.podMemberModel({
      pod: pod.id,
      virtualDevice: owner.id,
      role: MemberRole.OWNER,
      status: MemberStatus.JOINED,
      userStatus: ApprovalStatus.APPROVED,
      podStatus: ApprovalStatus.APPROVED,
    });
    await podMember.save();

    await this.updateMemberThumbnail(pod.id);

    return pod;
  }

  count(query: ListPodQuery): Promise<number> {
    const { filter } = buildMongooseQuery(query);
    return this.podModel.countDocuments(filter).exec();
  }

  list(query: ListPodQuery): Promise<PodDocument[]> {
    const { limit = 10, sort, offset = 0, filter } = buildMongooseQuery(query);
    return this.podModel
      .find(filter)
      .sort(sort)
      .skip(offset)
      .limit(limit)
      .exec();
  }

  getByIdOrDigitalld(searchCriteria: string): Promise<PodDocument | null> {
    if (isMongoId(searchCriteria)) {
      return this.podModel.findById(searchCriteria).exec();
    } else {
      const parts = searchCriteria.split(":");
      if (parts.length === 2) {
        const [prop, value] = parts;
        const query = { [prop as string]: value }; // 构造查询条件
        return this.podModel.findOne(query).exec();
      }
    }
    // 如果既不是有效的 ObjectId 也不是 prop:value 格式，返回 null
    return null;
  }

  async updateByIdOrDigitalld(
    searchCriteria: string,
    updateDto: UpdatePodDto,
  ): Promise<PodDocument | null> {
    // 获取现有文档
    const existingProject = await this.getByIdOrDigitalld(searchCriteria);
    if (!existingProject) {
      throw new NotFoundException({
        code: errCodes.POD_NOT_FOUND,
        message: `Pod ${searchCriteria} not found.`,
        details: [
          {
            field: "searchCriteria",
            message: `Pod ${searchCriteria} not found.`,
          },
        ],
      });
    }

    // 根据查询条件类型执行更新
    if (isMongoId(searchCriteria)) {
      return this.podModel
        .findByIdAndUpdate(searchCriteria, updateDto, {
          new: true,
        })
        .exec();
    } else {
      const parts = searchCriteria.split(":");
      if (parts.length === 2) {
        const [prop, value] = parts;
        const query = { [prop as string]: value };
        return this.podModel
          .findOneAndUpdate(query, updateDto, {
            new: true,
          })
          .exec();
      }
    }
    // 如果既不是有效的 ObjectId 也不是 prop:value 格式，返回 null
    return null;
  }

  async deleteByIdOrDigitalld(searchCriteria: string) {
    let deleted: PodDocument;
    if (isMongoId(searchCriteria)) {
      deleted = await this.podModel.findByIdAndDelete(searchCriteria).exec();
    } else {
      const parts = searchCriteria.split(":");
      if (parts.length === 2) {
        const [prop, value] = parts;
        const query = { [prop as string]: value };
        deleted = await this.podModel.findOneAndDelete(query).exec();
      }
    }
    if (deleted) {
      //删除所有pod成员
      await this.podMemberModel.deleteMany({ pod: deleted.id }).exec();
    }
    return deleted;
  }

  async setOwnerByIdOrDigitalld(searchCriteria: string, newOwnerId: string) {
    //根据newOwnerId判断虚拟设备是否存在
    const owner = await this.virtualDeviceService.get(newOwnerId);
    if (!owner) {
      throw new NotFoundException({
        code: errCodes.VIRTUAL_DEVICE_NOT_FOUND,
        message: `Virtual device ${newOwnerId} not found.`,
        details: [
          {
            field: "ownerId",
            message: `Virtual device ${newOwnerId} not found.`,
          },
        ],
      });
    }

    //判断泡泡屋是否存在
    const pod = await this.getByIdOrDigitalld(searchCriteria);
    if (!pod) {
      throw new NotFoundException({
        code: errCodes.POD_NOT_FOUND,
        message: `Pod ${searchCriteria} not found.`,
        details: [
          {
            field: "searchCriteria",
            message: `Pod ${searchCriteria} not found.`,
          },
        ],
      });
    }
    // 如果新owner已经是pod的owner，则返回204
    if (newOwnerId === pod.owner.id) {
      return null;
    }

    //新owner根据newOwnerId和pod id查询不到群成员，且状态必须为JOINED
    const podMember = await this.podMemberModel
      .find({
        pod: pod.id,
        virtualDevice: newOwnerId,
        status: MemberStatus.JOINED,
      })
      .exec();
    if (!podMember || podMember.length === 0) {
      throw new NotFoundException({
        code: errCodes.VIRTUAL_DEVICE_NOT_POD_MEMBER,
        message: `New virtual device ${newOwnerId} is not a member of pod ${pod.id}.`,
        details: [
          {
            field: "ownerId",
            message: `New virtual device ${newOwnerId} is not a member of pod ${pod.id}.`,
          },
        ],
      });
    }
    //查询原来的拥有着的成员信息
    const oldOwnerMemberinfo = await this.podMemberModel
      .find({
        pod: pod.id, // 泡泡屋 id
        virtualDevice: pod.owner.id, // 旧拥有者虚拟设备 id
        status: MemberStatus.JOINED, // 必须为 JOINED
      })
      .exec();
    if (!oldOwnerMemberinfo || oldOwnerMemberinfo.length === 0) {
      throw new NotFoundException({
        code: errCodes.VIRTUAL_DEVICE_NOT_POD_MEMBER,
        message: `Virtual device ${pod.owner.id} is not a member of pod ${pod.id}.`,
        details: [
          {
            field: "searchCriteria",
            message: `Virtual device ${pod.owner.id} is not a member of pod ${pod.id}.`,
          },
        ],
      });
    }

    // //更新泡泡屋拥有者
    const newPod = await this.podModel
      .findByIdAndUpdate(pod.id, { owner: newOwnerId }, { new: true })
      .exec();
    //更新原来的拥有者的状态为MEMBER
    await this.podMemberModel.findByIdAndUpdate(oldOwnerMemberinfo[0].id, {
      role: MemberRole.MEMBER,
    });

    //更新新的拥有者的状态为OWNER
    await this.podMemberModel.findByIdAndUpdate(podMember[0].id, {
      role: MemberRole.OWNER,
    });
    return newPod;
  }
  async updateMemberCount(podId: string): Promise<PodDocument | null> {
    const count = await this.podMemberModel
      .countDocuments({ pod: podId, status: MemberStatus.JOINED })
      .exec();
    return await this.podModel
      .findByIdAndUpdate(
        podId,
        { memberCount: count },
        {
          new: true,
        },
      )
      .exec();
  }

  async updateMemberThumbnail(
    searchCriteria: string,
  ): Promise<PodDocument | null> {
    // 获取 Pod
    const pod = await this.getByIdOrDigitalld(searchCriteria);
    if (!pod) {
      throw new NotFoundException({
        code: errCodes.POD_NOT_FOUND,
        message: `Pod ${searchCriteria} not found.`,
        details: [
          {
            field: "searchCriteria",
            message: `Pod ${searchCriteria} not found.`,
          },
        ],
      });
    }

    // 查询所有已加入的成员，按加入时间排序，取前9个
    const members = await this.podMemberModel
      .find({ pod: pod.id, status: MemberStatus.JOINED })
      .populate("virtualDevice")
      .sort({ joinAt: 1 })
      .limit(9)
      .exec();

    // 提取成员头像 如果没有虚拟设备头像，尝试使用角色头像
    const memberThumbnail = await Promise.all(
      members.map(async (member) => {
        // 优先使用虚拟设备的头像
        if (member.virtualDevice?.avatar) {
          return member.virtualDevice.avatar;
        }

        // 如果虚拟设备没有头像，但有characterId，则获取角色头像
        if (member.virtualDevice?.characterId) {
          try {
            const character = await this.characterService.get(
              member.virtualDevice.characterId,
            );
            if (character?.avatar) {
              return character.avatar;
            }
          } catch (error) {
            // 如果获取角色失败，继续使用null
            console.warn(
              `Failed to get character for virtual device ${member.virtualDevice.id}:`,
              error,
            );
          }
        }
        return null;
      }),
    ).then((avatars) => avatars.filter(Boolean)); // 过滤掉空值

    // 更新 Pod 的 memberThumbnail 字段
    return await this.podModel
      .findByIdAndUpdate(pod.id, { memberThumbnail }, { new: true })
      .exec();
  }
}
