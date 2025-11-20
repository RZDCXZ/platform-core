import {
  createGearSignToken,
  Gear,
  getProjectGear,
  updateProjectGear,
} from "@haivivi/aiot-sdk-ts-fetch";
import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { EventEmitter2 } from "@nestjs/event-emitter";
import { InjectModel } from "@nestjs/mongoose";
import {
  ChangeVirtualDeviceChatModeDto,
  VirtualDeviceChatMode,
} from "@repo/shared-module/virtual-device/dto/change-chat-mode";
import { randomDigits } from "@repo/ts-utils/random";
import { isMongoId } from "class-validator";
import { last } from "lodash";
import { Model } from "mongoose";

import { errCodes } from "src/common";
import { settings } from "src/config";
import {
  EVENT_VIRTUAL_DEVICE_CREATED,
  EVENT_VIRTUAL_DEVICE_DELETED,
  EVENT_VIRTUAL_DEVICE_UPDATED,
  EXTERNAL_DEVICE_FIRST_BIND,
} from "src/config/constants";
import { DeviceAuth } from "src/device-auth/entities/device-auth.entity";
import { buildMongooseQuery } from "src/lib/mongoose-helper";
import { OrderService } from "src/order";
import { PlanChannel, PlanService } from "src/plan";
import { PlaylistDocument } from "src/playlist";
import { UserService } from "src/user";
import { PalUser } from "src/user/entities/user.entity";

import { AddVdFamilyMemberDto } from "./dto/add-family-member.dto";
import { BindVirtualDeviceDto } from "./dto/bind-virtual-device.dto";
import { CreateVirtualDeviceDto } from "./dto/create-virtual-device.dto";
import { ListVirtualDeviceQuery } from "./dto/list-virtual-device.dto";
import { UpdateVirtualDeviceEpithetDto } from "./dto/update-epithet.dto";
import { UpdateVdFamilyMemberDto } from "./dto/update-family-member.dto";
import { UpdateVirtualDeviceJungTheoryDto } from "./dto/update-jung-theory.dto";
import { UpdateVirtualDeviceMiTheoryDto } from "./dto/update-mi-theory.dto";
import { UpdateVirtualDeviceDto } from "./dto/update-virtual-device.dto";
import {
  VdFamilyMember,
  VirtualDevice,
  VirtualDeviceDocument,
} from "./entities/virtual-device.entity";
import {
  VirtualDeviceCreatedEvent,
  VirtualDeviceDeletedEvent,
  VirtualDeviceUpdatedEvent,
} from "./virtual-device.events";

const MAX_RETRIES = 10;

const changeDto = (
  obj: CreateVirtualDeviceDto | UpdateVirtualDeviceDto | ListVirtualDeviceQuery,
) => {
  const { presetPromptIds, ...rest } = obj;
  return {
    ...rest,
    ...(presetPromptIds && { presetPrompts: presetPromptIds }),
  };
};

@Injectable()
export class VirtualDeviceService {
  constructor(
    private readonly eventEmitter: EventEmitter2,
    @InjectModel(VirtualDevice.name)
    private readonly virtualDeviceModel: Model<VirtualDeviceDocument>,
    private readonly orderService: OrderService,
    private readonly planService: PlanService,
    @InjectModel("Playlist")
    private readonly playlistModel: Model<PlaylistDocument>,
    private readonly userService: UserService,
  ) {}

  async create(createDto: CreateVirtualDeviceDto) {
    let user: PalUser;
    try {
      user = await this.userService.get(createDto.uid);
    } catch (error) {
      console.error(
        "Error retrieving user scope during virtual device creation:",
        error,
      );
    }

    let virtualDevice: VirtualDeviceDocument;
    let attempts = 0;
    while (attempts < MAX_RETRIES) {
      try {
        const digitalId = randomDigits(8);
        virtualDevice = new this.virtualDeviceModel({
          ...changeDto(createDto),
          userScope: user?.scope,
          digitalId,
        });
        await virtualDevice.save();
        break;
      } catch (error: any) {
        if (error.code === 11000) {
          virtualDevice = undefined;
          attempts++;
          console.warn("Duplicate digitalId detected, retrying...");
          continue;
        }
        throw error;
      }
    }

    if (!virtualDevice) {
      throw new ConflictException({
        code: errCodes.VIRTUAL_DEVICE_DIGITAL_ID_DUPLICATE,
        message: `Failed to create virtual device after ${MAX_RETRIES} attempts due to duplicate digitalId.`,
        details: [
          {
            field: "digitalId",
            message: `Failed to create virtual device after ${MAX_RETRIES} attempts due to duplicate digitalId.`,
          },
        ],
      });
    }

    this.eventEmitter.emit(
      EVENT_VIRTUAL_DEVICE_CREATED,
      new VirtualDeviceCreatedEvent(virtualDevice),
    );
    return virtualDevice;
  }

  count(query: ListVirtualDeviceQuery): Promise<number> {
    const { filter } = buildMongooseQuery(changeDto(query));
    return this.virtualDeviceModel.countDocuments(filter).exec();
  }

  list(query: ListVirtualDeviceQuery): Promise<VirtualDeviceDocument[]> {
    const {
      limit = 10,
      sort,
      offset = 0,
      filter,
    } = buildMongooseQuery(changeDto(query));
    return this.virtualDeviceModel
      .find(filter)
      .sort(sort)
      .skip(offset)
      .limit(limit)
      .exec();
  }

  get(id: string): Promise<VirtualDeviceDocument> {
    return this.virtualDeviceModel.findById(id).exec();
  }

  async getByIdOrDigitalId(
    searchCriteria: string,
  ): Promise<VirtualDeviceDocument> {
    if (isMongoId(searchCriteria)) {
      return this.get(searchCriteria);
    } else {
      const parts = searchCriteria.split(":");
      if (parts.length === 2) {
        const [prop, value] = parts;
        const query = { [prop as string]: value };
        return this.virtualDeviceModel.findOne(query).exec();
      }
    }
    return null;
  }

  getByGearId(gearId: string): Promise<VirtualDeviceDocument> {
    return this.virtualDeviceModel.findOne({ gearId }).exec();
  }

  getByDeviceSn(deviceSn: string): Promise<VirtualDeviceDocument> {
    return this.virtualDeviceModel.findOne({ deviceSn }).exec();
  }

  async update(
    id: string,
    updateDto: UpdateVirtualDeviceDto,
  ): Promise<VirtualDeviceDocument> {
    const virtualDevice = await this.virtualDeviceModel
      .findByIdAndUpdate(id, changeDto(updateDto), { new: true })
      .exec();
    if (virtualDevice) {
      this.eventEmitter.emit(
        EVENT_VIRTUAL_DEVICE_UPDATED,
        new VirtualDeviceUpdatedEvent(virtualDevice),
      );
    }
    return virtualDevice;
  }

  async clearPodId(id: string): Promise<VirtualDeviceDocument> {
    const virtualDevice = await this.virtualDeviceModel
      .findByIdAndUpdate(id, { podId: null }, { new: true })
      .exec();
    if (virtualDevice) {
      this.eventEmitter.emit(
        EVENT_VIRTUAL_DEVICE_UPDATED,
        new VirtualDeviceUpdatedEvent(virtualDevice),
      );
    }
    return virtualDevice;
  }

  async bind(
    id: string,
    bindDto: BindVirtualDeviceDto,
  ): Promise<{
    unbind: VirtualDeviceDocument | null;
    bind: VirtualDeviceDocument | null;
  }> {
    // 解绑该 gearId 的其他虚拟设备（gearId 有唯一索引，所以只会有一条）
    const unbind = await this.virtualDeviceModel
      .findOneAndUpdate(
        {
          gearId: bindDto.gearId,
          _id: { $ne: id },
        },
        {
          gearId: null,
          deviceSn: null,
          bindAt: null,
          unbindAt: new Date(),
        },
        { new: false }, // 返回解绑前的文档
      )
      .exec();

    // 绑定该设备
    const bind = await this.virtualDeviceModel
      .findByIdAndUpdate(id, bindDto, { new: true })
      .exec();

    if (bind) {
      this.eventEmitter.emit(
        EVENT_VIRTUAL_DEVICE_UPDATED,
        new VirtualDeviceUpdatedEvent(bind),
      );
    }

    return {
      unbind,
      bind,
    };
  }

  async unbind(id: string): Promise<VirtualDeviceDocument> {
    const virtualDevice = await this.virtualDeviceModel
      .findByIdAndUpdate(
        id,
        {
          gearId: null,
          deviceSn: null,
          bindAt: null,
          unbindAt: new Date(),
        },
        { new: true },
      )
      .exec();
    if (virtualDevice) {
      this.eventEmitter.emit(
        EVENT_VIRTUAL_DEVICE_UPDATED,
        new VirtualDeviceUpdatedEvent(virtualDevice),
      );
    }
    return virtualDevice;
  }

  async updateMiTheory(
    id: string,
    updateDto: UpdateVirtualDeviceMiTheoryDto,
  ): Promise<VirtualDeviceDocument> {
    const virtualDevice = await this.virtualDeviceModel
      .findByIdAndUpdate(
        id,
        {
          miTheory: {
            linguistic: updateDto.linguistic.toString(),
            logical: updateDto.logical.toString(),
            spatial: updateDto.spatial.toString(),
            kinesthetic: updateDto.kinesthetic.toString(),
            musical: updateDto.musical.toString(),
            interpersonal: updateDto.interpersonal.toString(),
            introspective: updateDto.introspective.toString(),
            naturalistic: updateDto.naturalistic.toString(),
            existential: updateDto.existential.toString(),
            calculationState: updateDto.calculationState,
          },
        },
        { new: true },
      )
      .exec();
    if (virtualDevice) {
      this.eventEmitter.emit(
        EVENT_VIRTUAL_DEVICE_UPDATED,
        new VirtualDeviceUpdatedEvent(virtualDevice),
      );
    }
    return virtualDevice;
  }

  async updateEpithet(
    id: string,
    updateDto: UpdateVirtualDeviceEpithetDto,
  ): Promise<VirtualDeviceDocument> {
    const virtualDevice = await this.virtualDeviceModel
      .findByIdAndUpdate(
        id,
        {
          epithet: updateDto,
        },
        { new: true },
      )
      .exec();
    if (virtualDevice) {
      this.eventEmitter.emit(
        EVENT_VIRTUAL_DEVICE_UPDATED,
        new VirtualDeviceUpdatedEvent(virtualDevice),
      );
    }
    return virtualDevice;
  }

  async updateJungTheory(
    id: string,
    updateDto: UpdateVirtualDeviceJungTheoryDto,
  ): Promise<VirtualDeviceDocument> {
    const virtualDevice = await this.virtualDeviceModel
      .findByIdAndUpdate(
        id,
        {
          jungTheory: updateDto,
        },
        { new: true },
      )
      .exec();
    if (virtualDevice) {
      this.eventEmitter.emit(
        EVENT_VIRTUAL_DEVICE_UPDATED,
        new VirtualDeviceUpdatedEvent(virtualDevice),
      );
    }
    return virtualDevice;
  }

  async delete(id: string) {
    const vd = await this.virtualDeviceModel.findByIdAndDelete(id).exec();
    this.eventEmitter.emit(
      EVENT_VIRTUAL_DEVICE_DELETED,
      new VirtualDeviceDeletedEvent(id),
    );
    return vd;
  }

  /**
   * Family Member
   */

  /**
   * Add family member
   *
   * @param virtualDeviceId virtual device id
   * @param addDto add family member dto
   * @returns
   */
  async addFamilyMember(
    virtualDeviceId: string,
    addDto: AddVdFamilyMemberDto,
  ): Promise<VdFamilyMember | undefined> {
    const virtualDevice = await this.virtualDeviceModel
      .findOneAndUpdate(
        { _id: virtualDeviceId },
        {
          $push: {
            familyMembers: {
              ...addDto,
              joinAt: new Date(),
              lastVisitAt: new Date(),
            },
          },
        },
        { new: true },
      )
      .exec();
    return last(virtualDevice?.familyMembers);
  }

  /**
   * Update family member
   *
   * @param virtualDeviceId virtual device id
   * @param familyMemberId family member
   * @param updateDto
   * @returns
   */
  async updateFamilyMember(
    virtualDeviceId: string,
    familyMemberId: string,
    updateDto: UpdateVdFamilyMemberDto,
  ): Promise<VdFamilyMember | undefined> {
    // 为了 partial update，需要将 updateDto 的字段转换为 { 'subDocs.$.field': value } 的形式
    const set = {};
    for (const field in updateDto) {
      set["familyMembers.$." + field] = updateDto[field];
    }
    const virtualDevice = await this.virtualDeviceModel
      .findOneAndUpdate(
        {
          _id: virtualDeviceId,
          "familyMembers._id": familyMemberId,
        },
        { $set: set },
        { new: true },
      )
      .exec();
    return virtualDevice?.familyMembers?.find(
      (item) => item.id == familyMemberId,
    );
  }

  /**
   * Delete family member
   *
   * @param virtualDeviceId virtual device id
   * @param familyMemberId family member
   */
  async deleteFamilyMember(virtualDeviceId: string, familyMemberId: string) {
    await this.virtualDeviceModel
      .findOneAndUpdate(
        {
          _id: virtualDeviceId,
          "familyMembers._id": familyMemberId,
        },
        { $pull: { familyMembers: { _id: familyMemberId } } },
      )
      .exec();
  }

  /**
   * 更新聊天时长和聊天次数
   * @param virtualDeviceId 虚拟设备 ID
   * @param durationMilliSec 本次聊天时长
   */
  async updateChatStatistics(
    virtualDeviceId: string,
    durationMilliSec: number,
  ): Promise<VirtualDeviceDocument> {
    return this.virtualDeviceModel
      .findByIdAndUpdate(
        virtualDeviceId,
        {
          $inc: {
            chatMilliSec: durationMilliSec || 0,
            chatCount: 1,
          },
          $set: { lastUsedAt: new Date() },
        },
        { new: true },
      )
      .exec();
  }

  async bindDevice(
    id: string,
    eid: string,
  ): Promise<{ signToken: DeviceAuth; unbind: VirtualDeviceDocument | null }> {
    // 绑定设备信息
    const gearResp = await getProjectGear({
      path: {
        projectSearchCriteria: `key:${settings.aiot.project.key}`,
        gearSearchCriteria: `eid:${eid}`,
      },
    });
    if (!gearResp.data) {
      throw new NotFoundException({
        code: errCodes.GEAR_NOT_FOUND,
        message: `Bind gear ${eid} failed`,
        keyPattern: "eid",
        keyValue: { eid },
      });
    }
    const gear = gearResp.data as Gear;
    const virtualDevice = await this.get(id);

    // 设备中绑定用户信息
    await updateProjectGear({
      path: {
        projectSearchCriteria: `key:${settings.aiot.project.key}`,
        gearSearchCriteria: gear.id,
      },
      body: {
        bindTo: virtualDevice.uid,
      },
    });

    // 在虚拟设备中绑定设备信息, 同时解绑该设备的其他绑定关系
    const { unbind } = await this.bind(id, {
      gearId: gear.id,
      deviceSn: gear.sn,
      bindAt: new Date(),
      ...(!virtualDevice.firstBindAt && {
        firstBindAt: new Date(),
      }),
    });

    // 签发 token
    const signTokenResp = await createGearSignToken({
      path: {
        projectSearchCriteria: `key:${settings.aiot.project.key}`,
        gearSearchCriteria: gear.id,
      },
    });

    // 处理首次绑定逻辑
    const externalId = `${EXTERNAL_DEVICE_FIRST_BIND}/${gear.sn}`;
    const order = await this.orderService.list({
      externalId,
    });

    // 没有绑定过
    if (order.length == 0) {
      const plan = await this.planService.list({
        channels: [PlanChannel.DEVICE_FIRST_BIND],
      });

      // 存在首次绑定计划
      if (plan.length > 0) {
        await this.orderService.create({
          planId: plan[0].id,
          channel: PlanChannel.DEVICE_FIRST_BIND,
          externalId,
          uid: virtualDevice.uid,
          description: `${virtualDevice.uid} 首次绑定设备 ${gear.sn} 赠送订单`,
        });
      }
    }

    return {
      signToken: signTokenResp.data,
      unbind,
    };
  }

  async changeChatMode(
    virtualDeviceId: string,
    dto: ChangeVirtualDeviceChatModeDto,
  ) {
    const { chatMode, id } = dto;

    const updateDto: Record<string, any> = {
      chatTopicId: null,
      podcastId: null,
      podId: null,
      playlistId: null,
    };

    switch (chatMode) {
      case VirtualDeviceChatMode.CHAT_TOPIC:
        updateDto.chatTopicId = id || null;
        break;

      case VirtualDeviceChatMode.POD:
        if (!id) {
          throw new BadRequestException({
            code: errCodes.POD_ID_REQUIRED,
            message: "Pod id is required",
            details: [{ field: "id", message: "Pod id is required" }],
          });
        }
        updateDto.podId = id;
        break;

      case VirtualDeviceChatMode.PODCAST:
        if (!id) {
          throw new BadRequestException({
            code: errCodes.PODCAST_ID_REQUIRED,
            message: "Podcast id is required",
            details: [{ field: "id", message: "Podcast id is required" }],
          });
        }
        updateDto.podcastId = id;
        break;

      case VirtualDeviceChatMode.ALBUM:
        if (!id) {
          throw new BadRequestException({
            code: errCodes.ALBUM_ID_REQUIRED,
            message: "Album id is required",
            details: [{ field: "id", message: "Album id is required" }],
          });
        }
        const vd = await this.get(virtualDeviceId);
        const playlist = await this.playlistModel
          .findOneAndUpdate(
            {
              virtualDevice: virtualDeviceId,
              album: id,
            },
            { $setOnInsert: { userId: vd.uid, playbackDuration: 0 } },
            { upsert: true, new: true },
          )
          .exec();
        updateDto.playlistId = playlist.id;

        break;

      default:
        throw new BadRequestException({
          code: errCodes.INVALID_CHAT_MODE,
          message: "Invalid chat mode",
          details: [{ field: "chatMode", message: "Unsupported chat mode" }],
        });
    }

    const virtualDevice = await this.virtualDeviceModel
      .findByIdAndUpdate(virtualDeviceId, updateDto, { new: true })
      .exec();
    if (virtualDevice) {
      this.eventEmitter.emit(
        EVENT_VIRTUAL_DEVICE_UPDATED,
        new VirtualDeviceUpdatedEvent(virtualDevice),
      );
    }

    return virtualDevice;
  }
}
