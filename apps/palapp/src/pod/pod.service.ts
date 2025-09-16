import {
  ListPodMembersData,
  PodMember,
  PodSetting,
  approvePodMember,
  createPod,
  createPodMember,
  deletePod,
  deletePodMember,
  getChatTopic,
  getPod,
  getPodMember,
  getRecentInviteList,
  getVirtualDevice,
  listPodMembers,
  podApprovePodMember,
  podRejectPodMember,
  rejectPodMember,
  setPodOwner,
  updatePod,
  updatePodMember,
  updateVirtualDevice,
} from "@haivivi/pal-sdk-ts-fetch";
import {
  ForbiddenException,
  Injectable,
  NotFoundException,
  PreconditionFailedException,
  UnauthorizedException,
} from "@nestjs/common";
import { MemberRole } from "@repo/shared-module/pod/entities/enums";

import { PalAppVirtualDevice } from "src/virtual-device";

import { errCodes } from "../common/err-code";
import { PalAppCreatePodDto } from "./dto/create-pod.dto";
import { PalAppInvitePodDto } from "./dto/invite-pod.dto";
import { PalAppListPodMembersQuery } from "./dto/list-pod-members.dto";
import { ListPodsType, PalAppListPodsQuery } from "./dto/list-pods.dto";
import { PalAppSetPodOwnerDto } from "./dto/set-pod-owner.dto";
import { PalAppSwitchToAIModeDto } from "./dto/switch-to-ai-mode.dto";
import { PalAppSwitchToPodChatModeDto } from "./dto/switch-to-pod-chat-mode.dto";
import { PalAppUpdatePodMemberAliasDto } from "./dto/update-pod-member-alias.dto";
import { PalAppUpdatePodDto } from "./dto/update-pod.dto";
import {
  ApprovalStatusEnum,
  MemberStatusEnum,
  PalAppPodMember,
} from "./entities/pod-member.entity";
import { PalAppPod } from "./entities/pod.entity";

@Injectable()
export class PodService {
  async createPod(
    virtualDeviceId: string,
    createDto: PalAppCreatePodDto,
  ): Promise<PalAppPod> {
    const { data: pod } = await createPod({
      path: { virtualDeviceId },
      body: {
        title: createDto.title,
        type: createDto.type,
        settings: createDto.settings as unknown as PodSetting,
        ownerId: virtualDeviceId,
      },
    });

    const { data: podMembers } = await listPodMembers({
      query: {
        podId: pod.id,
        virtualDeviceId,
      },
    });

    const podMember = podMembers[0];

    return PalAppPod.transToInstance(podMember);
  }

  async listPods(virtualDeviceId: string, query: PalAppListPodsQuery) {
    const { status, ...rest } = query;

    const queryParams: ListPodMembersData = {
      query: {
        virtualDeviceId,
        ...rest,
      },
    };

    // 根据 ListPodsType 构建不同的查询条件
    if (status) {
      switch (status) {
        case ListPodsType.JOINED:
          // 我加入的：status=JOINED
          queryParams.query.status = ["JOINED"];
          break;
        case ListPodsType.INVITED:
          // 被邀请的：inviterId != null
          queryParams.query.inviter_exists = true;
          queryParams.query.role = ["MEMBER"];
          break;
        case ListPodsType.REQUESTED:
          // 我申请的：inviterId == null
          queryParams.query.inviter_exists = false;
          queryParams.query.role = ["MEMBER"];
          break;
        case ListPodsType.PENDING:
          // 待处理的：status=PENDING_JOIN
          queryParams.query.status = ["PENDING_JOIN"];
          break;
      }
    }

    const res = await listPodMembers(queryParams);

    const list = res.data.map((podMember) =>
      PalAppPod.transToInstance(podMember),
    );

    if (query._count) {
      const count = Number(res.response.headers.get("x-total-count"));
      return {
        list,
        count,
      };
    }

    return { list };
  }

  async getOriginalPodMember(
    virtualDeviceId: string,
    searchCriteria: string,
  ): Promise<PodMember> {
    const { data: pod } = await getPod({
      path: { searchCriteria },
    });

    const { data: podMembers } = await listPodMembers({
      query: {
        podId: pod.id,
        virtualDeviceId,
      },
    });

    if (podMembers.length === 0) {
      throw new NotFoundException({
        code: errCodes.VIRTUAL_DEVICE_NOT_POD_MEMBER,
        message: `Virtual device ${virtualDeviceId} is not a member of pod ${searchCriteria}.`,
        details: [
          {
            field: "virtualDeviceId",
            message: `Virtual device ${virtualDeviceId} is not a member of pod ${searchCriteria}.`,
          },
        ],
      });
    }

    return podMembers[0];
  }

  async getPod(
    virtualDeviceId: string,
    searchCriteria: string,
  ): Promise<PalAppPod> {
    const podMember = await this.getOriginalPodMember(
      virtualDeviceId,
      searchCriteria,
    );

    return PalAppPod.transToInstance(podMember);
  }

  async updatePod(
    virtualDeviceId: string,
    searchCriteria: string,
    updateDto: PalAppUpdatePodDto,
  ) {
    const pod: PalAppPod = await this.getPod(virtualDeviceId, searchCriteria);

    if (pod.owner.id !== virtualDeviceId) {
      throw new UnauthorizedException({
        code: errCodes.NOT_POD_OWNER,
        message: `Virtual device ${virtualDeviceId} is not the owner of pod ${searchCriteria}.`,
        details: [
          {
            field: "virtualDeviceId",
            message: `Virtual device ${virtualDeviceId} is not the owner of pod ${searchCriteria}.`,
          },
        ],
      });
    }

    await updatePod({
      path: { searchCriteria },
      body: {
        title: updateDto.title ?? pod.title,
        type: updateDto.type ?? pod.type,
        settings: (updateDto.settings ?? pod.settings) as unknown as PodSetting,
      },
    });

    const { data: podMembers } = await listPodMembers({
      query: {
        podId: pod.id,
        virtualDeviceId,
      },
    });

    const podMember = podMembers[0];

    return PalAppPod.transToInstance(podMember);
  }

  async deletePod(virtualDeviceId: string, searchCriteria: string) {
    const pod: PalAppPod = await this.getPod(virtualDeviceId, searchCriteria);

    if (pod.owner.id !== virtualDeviceId) {
      throw new UnauthorizedException({
        code: errCodes.NOT_POD_OWNER,
        message: `Virtual device ${virtualDeviceId} is not the owner of pod ${searchCriteria}.`,
        details: [
          {
            field: "virtualDeviceId",
            message: `Virtual device ${virtualDeviceId} is not the owner of pod ${searchCriteria}.`,
          },
        ],
      });
    }

    await deletePod({
      path: { searchCriteria },
    });
  }

  async leavePod(virtualDeviceId: string, searchCriteria: string) {
    const pod: PalAppPod = await this.getPod(virtualDeviceId, searchCriteria);

    const { data: podMembers } = await listPodMembers({
      query: {
        podId: pod.id,
        virtualDeviceId,
        status: [MemberStatusEnum.JOINED],
      },
    });

    if (podMembers.length === 0) {
      throw new NotFoundException({
        code: errCodes.POD_MEMBER_NOT_FOUND,
        message: `Pod member not found for virtual device ${virtualDeviceId} in pod ${searchCriteria}.`,
        details: [
          {
            field: "virtualDeviceId",
            message: `Pod member not found for virtual device ${virtualDeviceId} in pod ${searchCriteria}.`,
          },
        ],
      });
    }

    const member = podMembers[0];

    // 判断成员是否为群主，如果是群主不能退群
    if (member.role === MemberRole.OWNER) {
      throw new PreconditionFailedException({
        code: errCodes.POD_OWNER_NOT_LEAVEPOD,
        message: `Pod owner not leave pod ${searchCriteria}.`,
        details: [
          {
            field: "virtualDeviceId",
            message: `Pod owner not leave pod ${searchCriteria}.`,
          },
        ],
      });
    }

    await deletePodMember({
      path: { memberId: member.id },
    });
  }

  async deletePodMember(
    virtualDeviceId: string,
    searchCriteria: string,
    memberId: string,
  ) {
    const pod: PalAppPod = await this.getPod(virtualDeviceId, searchCriteria);

    if (pod.owner.id !== virtualDeviceId) {
      throw new UnauthorizedException({
        code: errCodes.NOT_POD_OWNER,
        message: `Virtual device ${virtualDeviceId} is not the owner of pod ${searchCriteria}.`,
        details: [
          {
            field: "virtualDeviceId",
            message: `Virtual device ${virtualDeviceId} is not the owner of pod ${searchCriteria}.`,
          },
        ],
      });
    }
    const { data: podMember } = await getPodMember({
      path: { memberId },
    });
    if (podMember.virtualDevice.id == virtualDeviceId) {
      throw new PreconditionFailedException({
        code: errCodes.OWNER_CANNOT_DELETE_SELF,
        message: `Virtual device ${virtualDeviceId} cannot delete itself from pod ${searchCriteria}.`,
        details: [
          {
            field: "virtualDeviceId",
            message: `Virtual device ${virtualDeviceId} cannot delete itself from pod ${searchCriteria}.`,
          },
        ],
      });
    }
    await deletePodMember({
      path: { memberId },
    });
  }

  async listPodMembers(
    virtualDeviceId: string,
    searchCriteria: string,
    query: PalAppListPodMembersQuery,
  ) {
    const pod: PalAppPod = await this.getPod(virtualDeviceId, searchCriteria);
    if (pod.status !== MemberStatusEnum.JOINED) {
      throw new ForbiddenException({
        code: errCodes.VIRTUAL_DEVICE_NOT_JOIN,
        message: `Virtual device ${virtualDeviceId} has not joined pod ${searchCriteria}.`,
        details: [
          {
            field: "virtualDeviceId",
            message: `Virtual device ${virtualDeviceId} has not joined pod ${searchCriteria}.`,
          },
        ],
      });
    }

    const { userStatus, podStatus, status, ...rest } = query;

    const res = await listPodMembers({
      query: {
        podId: pod.id,
        ...rest,
        ...(userStatus && { userStatus: [userStatus] }),
        ...(podStatus && { podStatus: [podStatus] }),
        ...(status && { status: [status] }),
      },
    });

    const list = res.data.map((podMember) =>
      PalAppPodMember.transToInstance(podMember),
    );

    if (query._count) {
      const count = Number(res.response.headers.get("x-total-count"));
      return {
        list,
        count,
      };
    }

    return { list };
  }

  async getPodMember(
    virtualDeviceId: string,
    searchCriteria: string,
    memberId: string,
  ) {
    const pod: PalAppPod = await this.getPod(virtualDeviceId, searchCriteria);

    if (pod.status !== MemberStatusEnum.JOINED) {
      throw new ForbiddenException({
        code: errCodes.VIRTUAL_DEVICE_NOT_JOIN,
        message: `Virtual device ${virtualDeviceId} has not joined pod ${searchCriteria}.`,
        details: [
          {
            field: "virtualDeviceId",
            message: `Virtual device ${virtualDeviceId} has not joined pod ${searchCriteria}.`,
          },
        ],
      });
    }

    const { data: podMember } = await getPodMember({
      path: { memberId },
    });

    if (podMember.pod?.id !== pod.id) {
      throw new NotFoundException({
        code: errCodes.POD_MEMBER_NOT_FOUND,
        message: `Pod member ${memberId} not found in pod ${searchCriteria}.`,
        details: [
          {
            field: "memberId",
            message: `Pod member ${memberId} not found in pod ${searchCriteria}.`,
          },
        ],
      });
    }

    return PalAppPodMember.transToInstance(podMember);
  }

  async setPodOwner(
    virtualDeviceId: string,
    searchCriteria: string,
    setPodOwnerDto: PalAppSetPodOwnerDto,
  ) {
    const pod: PalAppPod = await this.getPod(virtualDeviceId, searchCriteria);

    if (pod.owner.id !== virtualDeviceId) {
      throw new UnauthorizedException({
        code: errCodes.NOT_POD_OWNER,
        message: `Virtual device ${virtualDeviceId} is not the owner of pod ${searchCriteria}.`,
        details: [
          {
            field: "virtualDeviceId",
            message: `Virtual device ${virtualDeviceId} is not the owner of pod ${searchCriteria}.`,
          },
        ],
      });
    }

    // 如果新owner已经是pod的owner，则返回null表示无需更改
    if (pod.owner.id === setPodOwnerDto.ownerId) {
      return null;
    }

    await setPodOwner({
      path: { searchCriteria },
      body: {
        ownerId: setPodOwnerDto.ownerId,
      },
    });

    const { data: podMembers } = await listPodMembers({
      query: {
        podId: pod.id,
        virtualDeviceId,
      },
    });

    const podMember = podMembers[0];

    return PalAppPod.transToInstance(podMember);
  }

  async updatePodMemberAlias(
    virtualDeviceId: string,
    searchCriteria: string,
    updateAliasDto: PalAppUpdatePodMemberAliasDto,
  ) {
    const podMember = await this.getOriginalPodMember(
      virtualDeviceId,
      searchCriteria,
    );

    if (virtualDeviceId !== podMember.virtualDevice.id) {
      throw new UnauthorizedException({
        code: errCodes.NOT_POD_MEMBER,
        message: `Pod member ${virtualDeviceId} does not belong to current user.`,
        details: [
          {
            field: "virtualDeviceId",
            message: `Pod member ${virtualDeviceId} does not belong to current user.`,
          },
        ],
      });
    }

    const { data: updatedMember } = await updatePodMember({
      path: { memberId: podMember.id },
      body: {
        userStatus: podMember.userStatus,
        podStatus: podMember.podStatus,
        role: podMember.role,
        alias: updateAliasDto.alias,
      },
    });

    return PalAppPodMember.transToInstance(updatedMember);
  }

  async joinPod(virtualDeviceId: string, searchCriteria: string) {
    const { data: pod } = await getPod({
      path: { searchCriteria },
    });

    const requireApproval = pod.settings?.requireApproval ?? false;

    const { data: existingMembers } = await listPodMembers({
      query: {
        podId: pod.id,
        virtualDeviceId,
      },
    });

    if (existingMembers.length > 0) {
      const existingMember = existingMembers[0];

      // 如果状态不是 NOT_JOINED，则报错
      if (existingMember.status !== MemberStatusEnum.NOT_JOINED) {
        throw new PreconditionFailedException({
          code: errCodes.POD_MEMBER_STATUS_ERROR,
          message: `Cannot join pod. Member status is ${existingMember.status}.`,
          details: [
            {
              field: "status",
              message: `Cannot join pod. Member status is ${existingMember.status}`,
            },
          ],
        });
      }

      // 如果状态是 NOT_JOINED，重置状态
      await deletePodMember({
        path: { memberId: existingMember.id },
      });
    }

    const { data: newMember } = await createPodMember({
      body: {
        podId: pod.id,
        virtualDeviceId,
        userStatus: ApprovalStatusEnum.APPROVED,
        podStatus: requireApproval
          ? ApprovalStatusEnum.PENDING
          : ApprovalStatusEnum.APPROVED,
      },
    });

    return PalAppPodMember.transToInstance(newMember);
  }

  async cancelPodJoin(virtualDeviceId: string, searchCriteria: string) {
    const { data: pod } = await getPod({
      path: { searchCriteria },
    });

    const { data: existingMembers } = await listPodMembers({
      query: {
        podId: pod.id,
        virtualDeviceId,
      },
    });

    if (existingMembers.length === 0) {
      throw new NotFoundException({
        code: errCodes.POD_MEMBER_NOT_FOUND,
        message: `Pod member not found for virtual device ${virtualDeviceId} in pod ${searchCriteria}.`,
        details: [
          {
            field: "virtualDeviceId",
            message: `Pod member not found for virtual device ${virtualDeviceId} in pod ${searchCriteria}.`,
          },
        ],
      });
    }

    const existingMember = existingMembers[0];

    if (existingMember.status !== MemberStatusEnum.PENDING_JOIN) {
      throw new PreconditionFailedException({
        code: errCodes.POD_MEMBER_STATUS_ERROR,
        message: `Cannot cancel join request. Member status is ${existingMember.status}.`,
        details: [
          {
            field: "status",
            message: `Cannot cancel join request. Member status is ${existingMember.status}.`,
          },
        ],
      });
    }

    await deletePodMember({
      path: { memberId: existingMember.id },
    });
  }

  async podAcceptJoin(
    virtualDeviceId: string,
    searchCriteria: string,
    memberId: string,
  ) {
    const pod: PalAppPod = await this.getPod(virtualDeviceId, searchCriteria);

    // 验证操作者是否为泡泡屋拥有者
    if (pod.owner.id !== virtualDeviceId) {
      throw new UnauthorizedException({
        code: errCodes.NOT_POD_OWNER,
        message: `Virtual device ${virtualDeviceId} is not the owner of pod ${searchCriteria}.`,
        details: [
          {
            field: "virtualDeviceId",
            message: `Virtual device ${virtualDeviceId} is not the owner of pod ${searchCriteria}.`,
          },
        ],
      });
    }

    // 获取要批准的成员信息
    const { data: member } = await getPodMember({
      path: { memberId },
    });

    // 验证成员是否属于该泡泡屋
    if (member.pod?.id !== pod.id) {
      throw new NotFoundException({
        code: errCodes.POD_MEMBER_NOT_FOUND,
        message: `Pod member ${memberId} not found in pod ${searchCriteria}.`,
        details: [
          {
            field: "memberId",
            message: `Pod member ${memberId} not found in pod ${searchCriteria}.`,
          },
        ],
      });
    }

    // 验证成员状态是否为待审批状态
    if (member.status !== MemberStatusEnum.PENDING_JOIN) {
      throw new PreconditionFailedException({
        code: errCodes.POD_MEMBER_STATUS_ERROR,
        message: `Cannot accept join request. Member status is ${member.status}.`,
        details: [
          {
            field: "status",
            message: `Cannot accept join request. Member status is ${member.status}.`,
          },
        ],
      });
    }

    // 批准入群申请
    const { data: updatedMember } = await podApprovePodMember({
      path: { memberId },
    });

    return PalAppPodMember.transToInstance(updatedMember as PodMember);
  }

  async podRejectJoin(
    virtualDeviceId: string,
    searchCriteria: string,
    memberId: string,
  ) {
    const pod: PalAppPod = await this.getPod(virtualDeviceId, searchCriteria);

    // 验证操作者是否为泡泡屋拥有者
    if (pod.owner.id !== virtualDeviceId) {
      throw new UnauthorizedException({
        code: errCodes.NOT_POD_OWNER,
        message: `Virtual device ${virtualDeviceId} is not the owner of pod ${searchCriteria}.`,
        details: [
          {
            field: "virtualDeviceId",
            message: `Virtual device ${virtualDeviceId} is not the owner of pod ${searchCriteria}.`,
          },
        ],
      });
    }

    // 获取要拒绝的成员信息
    const { data: member } = await getPodMember({
      path: { memberId },
    });

    // 验证成员是否属于该泡泡屋
    if (member.pod?.id !== pod.id) {
      throw new NotFoundException({
        code: errCodes.POD_MEMBER_NOT_FOUND,
        message: `Pod member ${memberId} not found in pod ${searchCriteria}.`,
        details: [
          {
            field: "memberId",
            message: `Pod member ${memberId} not found in pod ${searchCriteria}.`,
          },
        ],
      });
    }

    // 验证成员状态是否为待审批状态
    if (member.status !== MemberStatusEnum.PENDING_JOIN) {
      throw new PreconditionFailedException({
        code: errCodes.POD_MEMBER_STATUS_ERROR,
        message: `Cannot reject join request. Member status is ${member.status}.`,
        details: [
          {
            field: "status",
            message: `Cannot reject join request. Member status is ${member.status}.`,
          },
        ],
      });
    }

    // 拒绝入群申请
    const { data: updatedMember } = await podRejectPodMember({
      path: { memberId },
    });

    return PalAppPodMember.transToInstance(updatedMember as PodMember);
  }

  async invitePod(
    virtualDeviceId: string,
    searchCriteria: string,
    inviteDto: PalAppInvitePodDto,
  ) {
    const pod: PalAppPod = await this.getPod(virtualDeviceId, searchCriteria);

    const { data: targetVirtualDevice } = await getVirtualDevice({
      path: {
        searchCriteria: `digitalId:${inviteDto.digitalId}`,
      },
    });

    if (!targetVirtualDevice) {
      throw new NotFoundException({
        code: errCodes.VIRTUAL_DEVICE_NOT_FOUND,
        message: `Virtual device with digitalId ${inviteDto.digitalId} not found.`,
        details: [
          {
            field: "digitalId",
            message: `Virtual device with digitalId ${inviteDto.digitalId} not found.`,
          },
        ],
      });
    }

    const { data: existingMembers } = await listPodMembers({
      query: {
        podId: pod.id,
        virtualDeviceId: targetVirtualDevice.id,
      },
    });

    if (existingMembers.length > 0) {
      const existingMember = existingMembers[0];

      // 如果状态不是 NOT_JOINED，则报错
      if (existingMember.status !== MemberStatusEnum.NOT_JOINED) {
        throw new PreconditionFailedException({
          code: errCodes.USER_IS_ON_POD,
          message: `Cannot invite pod. Member status is ${existingMember.status}.`,
          details: [
            {
              field: "status",
              message: `Cannot invite pod. Member status is ${existingMember.status}`,
            },
          ],
        });
      }

      // 如果状态是 NOT_JOINED，重置状态
      await deletePodMember({
        path: { memberId: existingMember.id },
      });
    }

    const { data: newMember } = await createPodMember({
      body: {
        podId: pod.id,
        virtualDeviceId: targetVirtualDevice.id,
        inviterId: virtualDeviceId,
        userStatus: ApprovalStatusEnum.PENDING,
        podStatus:
          pod.settings.requireApproval === false ||
          pod.owner.id === virtualDeviceId
            ? ApprovalStatusEnum.APPROVED
            : ApprovalStatusEnum.PENDING,
      },
    });

    return PalAppPodMember.transToInstance(newMember);
  }

  async recentInviteListPodMember(
    virtualDeviceId: string,
    searchCriteria: string,
  ) {
    const pod: PalAppPod = await this.getPod(virtualDeviceId, searchCriteria);

    const { data: recentInvitedMembers } = await getRecentInviteList({
      query: {
        podId: pod.id,
        inviterId: virtualDeviceId,
        _limit: 20,
      },
    });

    return recentInvitedMembers.map((member) =>
      PalAppPodMember.transToInstance(member),
    );
  }

  async cancelInvitePod(
    virtualDeviceId: string,
    searchCriteria: string,
    memberId: string,
  ) {
    await getPod({ path: { searchCriteria } });

    const { data: podMember } = await getPodMember({
      path: { memberId },
    });

    if (podMember.inviter?.id !== virtualDeviceId) {
      throw new PreconditionFailedException({
        code: errCodes.VIRTUAL_DEVICE_NOT_INVITER_POD_MEMBER,
        message: `Virtual device ${virtualDeviceId} is not the inviter of member ${memberId}.`,
        details: [
          {
            field: "inviterId",
            message: `Virtual device ${virtualDeviceId} is not the inviter of member ${memberId}.`,
          },
        ],
      });
    }

    if (podMember.status !== MemberStatusEnum.PENDING_JOIN) {
      throw new PreconditionFailedException({
        code: errCodes.POD_MEMBER_STATUS_ERROR,
        message: `Cannot cancel invite. Member status is ${podMember.status}.`,
        details: [
          {
            field: "status",
            message: `Cannot cancel invite. Member status is ${podMember.status}.`,
          },
        ],
      });
    }

    await deletePodMember({
      path: { memberId },
    });
  }

  async acceptInvite(virtualDeviceId: string, searchCriteria: string) {
    const { data: pod } = await getPod({
      path: { searchCriteria },
    });

    const { data: existingMembers } = await listPodMembers({
      query: {
        podId: pod.id,
        virtualDeviceId,
      },
    });

    if (existingMembers.length === 0) {
      throw new NotFoundException({
        code: errCodes.POD_MEMBER_NOT_FOUND,
        message: `Pod member not found for virtual device ${virtualDeviceId} in pod ${searchCriteria}.`,
        details: [
          {
            field: "virtualDeviceId",
            message: `Pod member not found for virtual device ${virtualDeviceId} in pod ${searchCriteria}.`,
          },
        ],
      });
    }

    const existingMember = existingMembers[0];

    if (existingMember.status !== MemberStatusEnum.PENDING_JOIN) {
      throw new PreconditionFailedException({
        code: errCodes.POD_MEMBER_STATUS_ERROR,
        message: `Cannot accept invite. Member status is ${existingMember.status}.`,
        details: [
          {
            field: "status",
            message: `Cannot accept invite. Member status is ${existingMember.status}.`,
          },
        ],
      });
    }

    const { data: updatedMember } = await approvePodMember({
      path: { memberId: existingMember.id },
    });

    return PalAppPodMember.transToInstance(updatedMember as PodMember);
  }

  async rejectInvite(virtualDeviceId: string, searchCriteria: string) {
    const { data: pod } = await getPod({
      path: { searchCriteria },
    });

    const { data: existingMembers } = await listPodMembers({
      query: {
        podId: pod.id,
        virtualDeviceId,
      },
    });

    if (existingMembers.length === 0) {
      throw new NotFoundException({
        code: errCodes.POD_MEMBER_NOT_FOUND,
        message: `Pod member not found for virtual device ${virtualDeviceId} in pod ${searchCriteria}.`,
        details: [
          {
            field: "virtualDeviceId",
            message: `Pod member not found for virtual device ${virtualDeviceId} in pod ${searchCriteria}.`,
          },
        ],
      });
    }

    const existingMember = existingMembers[0];

    if (existingMember.status !== MemberStatusEnum.PENDING_JOIN) {
      throw new PreconditionFailedException({
        code: errCodes.POD_MEMBER_STATUS_ERROR,
        message: `Cannot reject invite. Member status is ${existingMember.status}.`,
        details: [
          {
            field: "status",
            message: `Cannot reject invite. Member status is ${existingMember.status}.`,
          },
        ],
      });
    }

    const { data: updatedMember } = await rejectPodMember({
      path: { memberId: existingMember.id },
    });

    return PalAppPodMember.transToInstance(updatedMember as PodMember);
  }

  async switchToAIMode(
    virtualDeviceId: string,
    switchDto: PalAppSwitchToAIModeDto,
  ) {
    if (switchDto.chatTopicId) {
      await getChatTopic({
        path: { chatTopicId: switchDto.chatTopicId },
      });
    }

    const { data: updatedDevice } = await updateVirtualDevice({
      path: { virtualDeviceId },
      body: {
        chatTopicId: switchDto.chatTopicId,
        podId: null,
        podcastId: null,
      },
    });

    return PalAppVirtualDevice.transToInstance(updatedDevice);
  }

  async switchToPodChatMode(
    virtualDeviceId: string,
    switchDto: PalAppSwitchToPodChatModeDto,
  ) {
    await this.getPod(virtualDeviceId, switchDto.podId);

    const { data: updatedDevice } = await updateVirtualDevice({
      path: { virtualDeviceId },
      body: {
        podId: switchDto.podId,
        podcastId: null,
      },
    });

    return PalAppVirtualDevice.transToInstance(updatedDevice);
  }
}
