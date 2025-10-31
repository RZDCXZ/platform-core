import {
  Injectable,
  NotFoundException,
  PreconditionFailedException,
} from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model, Types } from "mongoose";

import { errCodes } from "src/common";
import { buildMongooseQuery } from "src/lib/mongoose-helper";
import { PodService } from "src/pod/pod.service";
import { VirtualDeviceService } from "src/virtual-device";

import { CreatePodMemberDto } from "./dto/create-pod-member.dto";
import { ListPodMemberQuery } from "./dto/list-pod-member.dto";
import { RecentInviteListQuery } from "./dto/recent-invite-list.dto";
import { UpdatePodMemberDto } from "./dto/update-pod-member.dto";
import {
  ApprovalStatus,
  MemberStatus,
  PodMember,
  PodMemberDocument,
} from "./entities/pod-member.entity";

@Injectable()
export class PodMemberService {
  constructor(
    @InjectModel(PodMember.name)
    private readonly podMemberModel: Model<PodMemberDocument>,
    private readonly virtualDeviceService: VirtualDeviceService,
    private readonly podService: PodService,
  ) {}

  async create(createDto: CreatePodMemberDto): Promise<PodMemberDocument> {
    //判断成员虚拟设备是否存在
    const virtualDevice = await this.virtualDeviceService.get(
      createDto.virtualDevice,
    );
    if (!virtualDevice) {
      throw new NotFoundException({
        code: errCodes.VIRTUAL_DEVICE_NOT_FOUND,
        message: `No virtual device with id ${createDto.virtualDevice} found`,
        details: [
          {
            field: "virtualDeviceId",
            message: `Virtual device ${createDto.virtualDevice} not found.`,
          },
        ],
      });
    }
    //判断邀请人虚拟设备是否存在
    if (createDto.inviter != null) {
      const inviterVirtualDevice = await this.virtualDeviceService.get(
        createDto.inviter,
      );
      if (!inviterVirtualDevice) {
        throw new NotFoundException({
          code: errCodes.VIRTUAL_DEVICE_NOT_FOUND,
          message: `No virtual device with id ${createDto.inviter} found`,
          details: [
            {
              field: "inviterId",
              message: `Virtual device ${createDto.inviter} not found.`,
            },
          ],
        });
      }
    }
    //判断泡泡屋是否存在
    const pod = await this.podService.getByIdOrDigitalld(createDto.pod);
    if (!pod) {
      throw new NotFoundException({
        code: errCodes.POD_NOT_FOUND,
        message: `No pod with id ${createDto.pod} found`,
        details: [
          {
            field: "podId",
            message: `Pod ${createDto.pod} not found.`,
          },
        ],
      });
    }
    const createdPayment = new this.podMemberModel({
      ...createDto,
    });

    return this.handleApproval(createdPayment);
  }

  count(query: ListPodMemberQuery): Promise<number> {
    const { filter } = buildMongooseQuery(query);
    return this.podMemberModel.countDocuments(filter).exec();
  }

  list(query: ListPodMemberQuery): Promise<PodMemberDocument[]> {
    const { limit = 10, sort, offset = 0, filter } = buildMongooseQuery(query);
    return this.podMemberModel
      .find(filter)
      .sort(sort)
      .skip(offset)
      .limit(limit)
      .exec();
  }

  get(id: string): Promise<PodMemberDocument> {
    return this.podMemberModel.findById(id).exec();
  }

  async update(
    id: string,
    updateDto: UpdatePodMemberDto,
  ): Promise<PodMemberDocument> {
    const podMember = await this.podMemberModel.findById(id).exec();
    if (!podMember)
      throw new NotFoundException({
        code: errCodes.POD_MEMBER_NOT_FOUND,
        message: `PodMember ${id} not found.`,
        details: [
          {
            field: "memberId",
            message: `PodMember ${id} not found.`,
          },
        ],
      });
    return this.handleApproval(Object.assign(podMember, updateDto));
  }

  async delete(id: string) {
    // 先获取（自动填充）再删除，保证可用到稳定的 pod/virtualDevice 结构
    const member = await this.get(id);

    if (member) {
      const memberPodId: string = member.pod.id;
      const memberVdId: string = member.virtualDevice.id;

      // 删除成员记录
      await this.podMemberModel.deleteOne({ _id: id }).exec();

      const vd = await this.virtualDeviceService.get(memberVdId);
      if (vd.podId === memberPodId) {
        await this.virtualDeviceService.clearPodId(memberVdId);
      }

      await this.podService.updateMemberCount(memberPodId);
      await this.podService.updateMemberThumbnail(memberPodId);
    }

    return member;
  }

  /**
   * 验证成员并检查状态
   * @param memberId 成员ID
   * @param statusField 要检查的状态字段
   * @returns 验证通过的成员对象
   */
  async validateMember(memberId: string): Promise<PodMemberDocument> {
    const member = await this.get(memberId);

    if (!member) {
      throw new NotFoundException({
        code: errCodes.POD_MEMBER_NOT_FOUND,
        message: `PodMember ${memberId} not found.`,
        details: [
          {
            field: "memberId",
            message: `PodMember ${memberId} not found.`,
          },
        ],
      });
    }

    // 检查是否有任一状态为REJECTED
    const { REJECTED } = ApprovalStatus;
    if (member.userStatus === REJECTED || member.podStatus === REJECTED) {
      throw new PreconditionFailedException({
        code: errCodes.POD_MEMBER_STATUS_ERROR,
        message: "Member has been rejected",
        details: [
          {
            field: "status",
            message: `Member has been rejected by ${member.userStatus === REJECTED ? "user" : "pod"}`,
          },
        ],
      });
    }

    // 检查状态是否为PENDING
    const { PENDING_JOIN } = MemberStatus;
    if (member.status != null && member.status !== PENDING_JOIN) {
      throw new PreconditionFailedException({
        code: errCodes.POD_MEMBER_STATUS_ERROR,
        message: "Member status is not PENDING",
        details: [
          {
            field: "status",
            message: `Member status is ${member.status}`,
          },
        ],
      });
    }

    return member;
  }

  /**
   * 处理成员状态变更
   * @param member 成员对象
   * @param statusUpdate 状态更新对象，包含 userStatus 或 podStatus 的变更
   * @returns 更新后的成员信息
   */
  async handleApproval(member: PodMemberDocument): Promise<PodMemberDocument> {
    // 根据状态组合确定最终状态
    const { APPROVED, REJECTED } = ApprovalStatus;
    if (member.userStatus === APPROVED && member.podStatus === APPROVED) {
      member.status = MemberStatus.JOINED;
      member.joinAt = new Date();
    } else if (
      member.userStatus === REJECTED ||
      member.podStatus === REJECTED
    ) {
      member.status = MemberStatus.NOT_JOINED;
      member.rejectAt = new Date();
    } else {
      member.status = MemberStatus.PENDING_JOIN;
    }
    await member.save();
    const pod = await this.podService.updateMemberCount(member.pod.id);
    await this.podService.updateMemberThumbnail(member.pod.id);
    member.pod = pod;
    return member;
  }

  /**
   * 用户接受邀请
   */
  async userApprove(memberId: string): Promise<PodMemberDocument> {
    const member = await this.validateMember(memberId);

    // 只能从PENDING转为APPROVED
    if (member.userStatus !== ApprovalStatus.PENDING) {
      throw new PreconditionFailedException({
        code: errCodes.POD_MEMBER_STATUS_ERROR,
        message: `Cannot approve when user status is ${member.userStatus}`,
        details: [
          {
            field: "userStatus",
            message: `Current user status is ${member.userStatus}, must be PENDING`,
          },
        ],
      });
    }

    member.userStatus = ApprovalStatus.APPROVED;
    return this.handleApproval(member);
  }

  /**
   * 用户拒绝邀请
   */
  async userReject(memberId: string): Promise<PodMemberDocument> {
    const member = await this.validateMember(memberId);

    // 只能从PENDING转为REJECTED
    if (member.userStatus !== ApprovalStatus.PENDING) {
      throw new PreconditionFailedException({
        code: errCodes.POD_MEMBER_STATUS_ERROR,
        message: `Cannot reject when user status is ${member.userStatus}`,
        details: [
          {
            field: "userStatus",
            message: `Current user status is ${member.userStatus}, must be PENDING`,
          },
        ],
      });
    }

    member.userStatus = ApprovalStatus.REJECTED;
    return this.handleApproval(member);
  }

  /**
   * 泡泡屋接受邀请
   */
  async podApprove(memberId: string): Promise<PodMemberDocument> {
    const member = await this.validateMember(memberId);

    // 只能从PENDING转为APPROVED
    if (member.podStatus !== ApprovalStatus.PENDING) {
      throw new PreconditionFailedException({
        code: errCodes.POD_MEMBER_STATUS_ERROR,
        message: `Cannot approve when pod status is ${member.podStatus}`,
        details: [
          {
            field: "podStatus",
            message: `Current user pod is ${member.podStatus}, must be PENDING`,
          },
        ],
      });
    }

    member.podStatus = ApprovalStatus.APPROVED;
    return this.handleApproval(member);
  }

  /**
   * 泡泡屋拒绝邀请
   */
  async podReject(memberId: string): Promise<PodMemberDocument> {
    const member = await this.validateMember(memberId);

    // 只能从PENDING转为REJECTED
    if (member.podStatus !== ApprovalStatus.PENDING) {
      throw new PreconditionFailedException({
        code: errCodes.POD_MEMBER_STATUS_ERROR,
        message: `Cannot reject when pod status is ${member.podStatus}`,
        details: [
          {
            field: "podStatus",
            message: `Current pod status is ${member.podStatus}, must be PENDING`,
          },
        ],
      });
    }

    member.podStatus = ApprovalStatus.REJECTED;
    return this.handleApproval(member);
  }

  /**
   * 获取最近邀请的成员列表
   * 排除指定 pod 中的成员，按虚拟设备去重
   */
  async getRecentInviteList(
    query: RecentInviteListQuery,
  ): Promise<PodMemberDocument[]> {
    const { podId, inviterId, _limit = 20 } = query;

    // 转换 ID 为 ObjectId
    const podObjectId = new Types.ObjectId(podId);
    const inviterObjectId = new Types.ObjectId(inviterId);

    // 步骤1: 获取指定 pod 的所有成员的 virtualDeviceId
    const podMembers = await this.podMemberModel
      .find({ pod: podObjectId })
      .select("virtualDevice")
      .lean();

    const excludeVirtualDeviceIds = podMembers.map(
      (m) => new Types.ObjectId(m.virtualDevice.toString()),
    );

    // 步骤2: 查询该邀请者邀请的成员
    // - 邀请者是 inviterId
    // - 状态为 JOINED
    // - 排除已在 pod 中的虚拟设备
    // - 按 virtualDevice 去重（使用聚合管道）
    const recentInvites = await this.podMemberModel.aggregate([
      {
        $match: {
          inviter: inviterObjectId,
          status: MemberStatus.JOINED,
          virtualDevice: { $nin: excludeVirtualDeviceIds },
        },
      },
      {
        $sort: { joinAt: -1 }, // 先按加入时间排序
      },
      {
        $group: {
          _id: "$virtualDevice", // 按 virtualDevice 分组去重
          doc: { $first: "$$ROOT" }, // 取每组的第一个（最新的）
        },
      },
      {
        $replaceRoot: { newRoot: "$doc" }, // 恢复原始文档结构
      },
      {
        $limit: _limit,
      },
      {
        $addFields: {
          id: "$_id", // 添加 id 字段
          _id: "$$REMOVE", // 移除 _id 字段
        },
      },
    ]);

    // 填充关联数据
    return this.podMemberModel.populate(recentInvites, [
      { path: "pod" },
      { path: "virtualDevice" },
      { path: "inviter" },
    ]);
  }
}
