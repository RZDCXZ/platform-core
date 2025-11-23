import { getGearState } from "@haivivi/aiot-sdk-ts-fetch";
import {
  acceptInvitation,
  createInvitation,
  createVirtualDevice,
  CreateVirtualDeviceDto,
  deleteVdFamilyMember,
  deleteVirtualDevice,
  getAchievementProgress,
  getAlbum,
  getChatTopic,
  getConversation as getPalConversation,
  getConversationFromBackup as getPalConversationFromBackup,
  getDeviceLog as getPalDeviceLog,
  getDeviceLogFromBackup as getPalDeviceLogFromBackup,
  getPlaylist,
  getPod,
  getPodcast,
  getReport,
  getVirtualDevice,
  listAchievementProgress,
  listConversations,
  ListConversationsData,
  listDeviceLogsByTimeline,
  ListDeviceLogsByTimelineData,
  listReports,
  ListReportsData,
  listVdFamilyMembers,
  listVirtualDevices,
  ListVirtualDevicesData,
  changeVirtualDeviceChatMode as palChangeVirtualDeviceChatMode,
  rejectInvitation,
  unbindDevice,
  updatePlaylist,
  updateVdFamilyMember,
  updateVirtualDevice,
  UpdateVirtualDeviceDto,
} from "@haivivi/pal-sdk-ts-fetch";
import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import {
  ChangeVirtualDeviceChatModeDto,
  VirtualDeviceChatMode,
} from "@repo/shared-module/virtual-device/dto/change-chat-mode";
import { intersection, uniqBy } from "lodash";

import { errCodes } from "src/common";
import { ResourceRole } from "src/common/resource-role";
import { settings } from "src/config";

import { PalAppAcceptInviteVdFamilyMemberDto } from "./dto/accept-invite-family-member.dto";
import { PalAppCreateVirtualDeviceDto } from "./dto/create-virtual-device.dto";
import { PalAppListConversationQuery } from "./dto/list-conversation.dto";
import { PalAppListReportQuery } from "./dto/list-report.dto";
import { PalAppListVirtualDeviceLogQuery } from "./dto/list-virtual-device-log.dto";
import { PalAppListVirtualDeviceQuery } from "./dto/list-virtual-device.dto";
import { PalAppRejectInviteVdFamilyMemberDto } from "./dto/reject-invite-family-member.dto";
import { PalAppUpdateVdFamilyMemberDto } from "./dto/update-family-member.dto";
import { PalAppUpdatePlaylistSettingDto } from "./dto/update-playlist-setting.dto";
import { PalAppUpdateVirtualDeviceDto } from "./dto/update-virtual-device.dto";
import { PalAppAchievementProgress } from "./entities/achievement-progress.entity";
import { PalAppConversation } from "./entities/conversation.entity";
import { PalAppVdInvitationResult } from "./entities/invitation.entity";
import { PalAppPlaylist } from "./entities/playlist.entity";
import { PalAppReport, ReportStatusEnum } from "./entities/report.entity";
import { PalAppVirtualDeviceLog } from "./entities/virtual-device-log.entity";
import {
  PalAppVdFamilyMember,
  PalAppVdRolePermission,
  PalAppVirtualDevice,
} from "./entities/virtual-device.entity";

export type ListVirtualDeviceResult = {
  list: PalAppVirtualDevice[];
  count: number;
};

export type ListConversationResult = {
  list: PalAppConversation[];
};

export type ListReportResult = {
  list: PalAppReport[];
  count?: number;
};

export type ListAchievementProgressResult = {
  list: PalAppAchievementProgress[];
  count: number;
};

export type ListVirtualDeviceLogResult = {
  list: PalAppVirtualDeviceLog[];
  count?: number;
};

const LIST_LIMIT = 1000;

@Injectable()
export class VirtualDeviceService {
  async create(
    uid: string,
    createDto: PalAppCreateVirtualDeviceDto,
  ): Promise<PalAppVirtualDevice> {
    const { child, ...rest } = createDto;
    const body: CreateVirtualDeviceDto = {
      uid,
      ...rest,
    };
    if (child) {
      body.child = child;
    }
    const res = await createVirtualDevice({
      body,
    });
    return PalAppVirtualDevice.transToInstance(res.data);
  }

  async list(
    uid: string,
    query: PalAppListVirtualDeviceQuery,
  ): Promise<ListVirtualDeviceResult> {
    // 分别获取 用户拥有的设备 和 用户被共享的设备，需要去重
    const ownerVds = await listVirtualDevices({
      query: {
        ...query,
        _limit: LIST_LIMIT,
        uid,
      },
    } as ListVirtualDevicesData);
    const memberVds = await listVirtualDevices({
      query: {
        ...query,
        _limit: LIST_LIMIT,
        "familyMembers.uid": uid,
      },
    } as ListVirtualDevicesData);

    const list = uniqBy([...ownerVds.data, ...memberVds.data], "id").map(
      (vd) => {
        const { uid: ownerId, familyMembers } = vd;
        if (ownerId === uid) {
          return {
            ...PalAppVirtualDevice.transToInstance(vd),
            permissions: PalAppVdRolePermission[ResourceRole.OWNER],
          };
        } else {
          const member = familyMembers.find((m) => m.uid === uid);
          if (member) {
            return {
              ...PalAppVirtualDevice.transToInstance(vd),
              permissions: PalAppVdRolePermission[ResourceRole.FAMILY_MEMBER],
            };
          }
        }
        return PalAppVirtualDevice.transToInstance(vd);
      },
    );

    const count = list.length;

    return {
      list,
      count,
    };
  }

  async get(id: string): Promise<PalAppVirtualDevice> {
    const res = await getVirtualDevice({
      path: {
        searchCriteria: id,
      },
    });
    return PalAppVirtualDevice.transToInstance(res.data);
  }

  async update(
    id: string,
    updateDto: PalAppUpdateVirtualDeviceDto,
  ): Promise<PalAppVirtualDevice> {
    const { child, ...rest } = updateDto;
    const body: UpdateVirtualDeviceDto = { ...rest };
    if (child) {
      body.child = child;
    }
    const res = await updateVirtualDevice({
      path: {
        virtualDeviceId: id,
      },
      body,
    });
    return PalAppVirtualDevice.transToInstance(res.data);
  }

  async delete(id: string) {
    return await deleteVirtualDevice({
      path: {
        virtualDeviceId: id,
      },
    });
  }

  /**
   * Family Member
   */

  /**
   * List family members
   *
   * @param virtualDeviceId virtual device id
   * @returns
   */
  async listFamilyMembers(
    virtualDeviceId: string,
  ): Promise<PalAppVdFamilyMember[]> {
    const res = await listVdFamilyMembers({
      path: { virtualDeviceId },
    });
    const list = res.data.map((member) =>
      PalAppVdFamilyMember.transToInstance(member),
    );
    return list;
  }

  /**
   * Delete family member
   *
   * @param virtualDeviceId virtual device id
   * @param familyMemberId family member id
   */
  async deleteFamilyMember(virtualDeviceId: string, familyMemberId: string) {
    await deleteVdFamilyMember({
      path: {
        virtualDeviceId,
        familyMemberId,
      },
    });
  }

  /**
   * Update family member
   *
   * @param virtualDeviceId virtual device id
   * @param familyMemberId family member id
   */
  async updateFamilyMember(
    virtualDeviceId: string,
    familyMemberId: string,
    updateDto: PalAppUpdateVdFamilyMemberDto,
  ): Promise<PalAppVdFamilyMember> {
    const { relationship, ...rest } = updateDto;
    const res = await updateVdFamilyMember({
      path: {
        virtualDeviceId,
        familyMemberId,
      },
      body: {
        relationship: relationship,
        ...rest,
      },
    });
    return PalAppVdFamilyMember.transToInstance(res.data);
  }

  /**
   * Invite family member
   *
   * @param virtualDeviceId virtual device id
   * @returns
   */
  async inviteFamilyMember(
    userId: string,
    virtualDeviceId: string,
  ): Promise<PalAppVdInvitationResult> {
    const res = await createInvitation({
      body: {
        virtualDeviceId,
        createBy: userId,
      },
    });
    return {
      url: `${settings.www.endpoint}/invitation/${res.data.id}`,
      code: res.data.code,
      invitationId: res.data.id,
    };
  }

  /**
   * Accept family member invatation
   *
   * @param virtualDeviceId virtual device id
   * @param acceptlInviteDto PalAppAcceptInviteVdFamilyMemberDto
   */
  async acceptInviteFamilyMember(
    userId: string,
    virtualDeviceId: string,
    acceptlInviteDto: PalAppAcceptInviteVdFamilyMemberDto,
  ): Promise<PalAppVdFamilyMember> {
    const { invitationId, relationship, ...rest } = acceptlInviteDto;
    await acceptInvitation({
      path: { invitationId },
      body: {
        uid: userId,
        relationship: relationship,
        ...rest,
      },
    });
    const members = await this.listFamilyMembers(virtualDeviceId);
    return members.find((item) => item.uid === userId);
  }

  /**
   * Reject family member invatation
   *
   * @param virtualDeviceId virtual device id
   * @param arejectInviteDto PalAppRejectInviteVdFamilyMemberDto
   */
  async rejectInviteFamilyMember(
    arejectInviteDto: PalAppRejectInviteVdFamilyMemberDto,
  ) {
    const { invitationId, ...rest } = arejectInviteDto;
    await rejectInvitation({
      path: { invitationId },
      body: rest,
    });
  }

  /**
   * Device state
   */

  /**
   * Get gear state
   * @param gearId
   * @returns
   */
  async getGearState(gearId: string): Promise<any> {
    const res = await getGearState({
      path: {
        projectSearchCriteria: `key:${settings.aiot.project.key}`,
        gearSearchCriteria: gearId,
      },
    });
    return this.filterGearStateData(res.data);
  }

  /**
   * Filter gear state data to remove sensitive fields for client consumption
   * @param data
   * @returns
   */
  private filterGearStateData(data: any): any {
    if (!data || typeof data !== "object") {
      return data;
    }

    const filtered = { ...data };

    // Remove wifi_scan from stats
    if (filtered.stats && filtered.stats.wifi_scan) {
      delete filtered.stats.wifi_scan;
    }

    // Remove bssid from wifi_network
    if (
      filtered.stats &&
      filtered.stats.wifi_network &&
      filtered.stats.wifi_network.bssid
    ) {
      delete filtered.stats.wifi_network.bssid;
    }

    return filtered;
  }

  /**
   * list convertsation
   * @param virtualDeviceId
   * @param uid
   * @returns
   */
  async listConversations(
    virtualDeviceId: string,
    uid: string,
    query: PalAppListConversationQuery,
  ): Promise<ListConversationResult> {
    const { _sort, ...rest } = query;
    const res = await listConversations({
      query: {
        virtualDeviceIds: [virtualDeviceId],
        userIds: [uid],
        ...(_sort && { _sort: _sort }),
        ...rest,
      },
    } as ListConversationsData);
    const list = res.data.map((conversation) =>
      PalAppConversation.transToInstance(conversation),
    );
    return { list };
  }

  /**
   * get convertsation
   * @param id
   * @returns
   */
  async getConversation(id: string): Promise<PalAppConversation> {
    const res = await getPalConversation({
      path: {
        conversationId: id,
      },
    });
    return PalAppConversation.transToInstance(res.data);
  }

  /**
   * get convertsation from backup
   * @param id
   * @returns
   */
  async getConversationFromBackup(
    backupId: string,
    id: string,
  ): Promise<PalAppConversation> {
    const res = await getPalConversationFromBackup({
      path: {
        deviceLogBackupId: backupId,
        deviceLogId: id,
      },
    });
    return PalAppConversation.transToInstance(res.data);
  }

  /**
   * list reports
   * @param virtualDeviceId
   * @param uid
   * @returns
   */
  async listReports(
    virtualDeviceId: string,
    uid: string,
    query: PalAppListReportQuery,
  ): Promise<ListReportResult> {
    const {
      _sort = "-startAt",
      _limit = 10,
      startAt_lte = new Date(),
      status = ReportStatusEnum.RELEASED,
      ...rest
    } = query;
    const res = await listReports({
      query: {
        virtualDeviceId,
        uid,
        _sort,
        _limit,
        status,
        startAt_lte,
        ...rest,
      },
    } as ListReportsData);
    const list = res.data.map((report) => PalAppReport.transToInstance(report));
    if (query._count) {
      const count = Number(res.response.headers.get("x-total-count"));
      return {
        list,
        count,
      };
    }
    return { list };
  }

  /**
   * get report
   * @param id
   * @returns
   */
  async getReport(id: string): Promise<PalAppReport> {
    const res = await getReport({
      path: {
        reportId: id,
      },
    });
    return PalAppReport.transToInstance(res.data);
  }

  /**
   * list achievement progress
   * @param virtualDeviceId
   * @param uid
   * @returns
   */
  async listAchievementProgress(
    virtualDeviceId: string,
    uid: string,
  ): Promise<ListAchievementProgressResult> {
    const res = await listAchievementProgress({
      query: {
        virtualDeviceId,
        uid,
      },
    });
    const list = res.data.map((achievementProgress) =>
      PalAppAchievementProgress.transToInstance(achievementProgress),
    );
    const count = Number(res.response.headers.get("x-total-count"));
    return {
      list,
      count,
    };
  }

  /**
   * get achievement progress
   * @param id
   * @returns
   */
  async getAchievementProgress(id: string): Promise<PalAppAchievementProgress> {
    const res = await getAchievementProgress({
      path: {
        achievementProgressId: id,
      },
    });
    return PalAppAchievementProgress.transToInstance(res.data);
  }

  /**
   * Unbind device
   * @param id
   * @param dto
   * @returns
   */
  async unbind(id: string) {
    return await unbindDevice({
      path: {
        virtualDeviceId: id,
      },
    });
  }

  /**
   * 获取用户在该资源中的角色列表
   * @param userId
   * @param vd
   * @returns
   */
  getRoles(userId: string, vd: PalAppVirtualDevice): ResourceRole[] {
    const roles = [];
    if (vd.uid === userId) {
      roles.push(ResourceRole.OWNER);
    }
    if (vd.familyMembers) {
      const acceptFamilyUids = vd.familyMembers.map((item) => item.uid);
      if (acceptFamilyUids.includes(userId)) {
        roles.push(ResourceRole.FAMILY_MEMBER);
      }
    }
    return roles;
  }

  /**
   * 判断是否可以查看该资源
   * @param userId
   * @param vd
   * @returns
   */
  canView(userId: string, vd: PalAppVirtualDevice): PalAppVirtualDevice {
    const roles = this.getRoles(userId, vd);
    if (
      intersection([ResourceRole.OWNER, ResourceRole.FAMILY_MEMBER], roles)
        .length > 0
    ) {
      return vd;
    }
    throw new ForbiddenException({
      code: errCodes.VIRTUAL_DEVICE_VIEW_FORBIDDEN,
      message: `The user ${userId} has no permission to view the virtual device ${vd.id}.`,
      details: [
        {
          message: `The user ${userId} has no permission to view the virtual device ${vd.id}.`,
          field: "userId",
        },
        {
          message: `The user ${userId} has no permission to view the virtual device ${vd.id}.`,
          field: "virtualDeviceId",
        },
      ],
    });
  }

  /**
   * 判断是否可以更新该资源
   * @param userId
   * @param vd
   * @returns
   */
  canUpdate(userId: string, vd: PalAppVirtualDevice): PalAppVirtualDevice {
    const roles = this.getRoles(userId, vd);
    if (roles.includes(ResourceRole.OWNER)) {
      return vd;
    }
    throw new ForbiddenException({
      code: errCodes.VIRTUAL_DEVICE_UPDATE_FORBIDDEN,
      message: `The user ${userId} has no permission to update the virtual device ${vd.id}.`,
      details: [
        {
          message: `The user ${userId} has no permission to update the virtual device ${vd.id}.`,
          field: "userId",
        },
        {
          message: `The user ${userId} has no permission to update the virtual device ${vd.id}.`,
          field: "virtualDeviceId",
        },
      ],
    });
  }

  /**
   * 判断是否可以更新该资源
   * @param userId
   * @param vd
   * @returns
   */
  canDelete(userId: string, vd: PalAppVirtualDevice): PalAppVirtualDevice {
    const roles = this.getRoles(userId, vd);
    if (roles.includes(ResourceRole.OWNER)) {
      return vd;
    }
    throw new ForbiddenException({
      code: errCodes.VIRTUAL_DEVICE_DELETE_FORBIDDEN,
      message: `The user ${userId} has no permission to delete the virtual device ${vd.id}.`,
      details: [
        {
          message: `The user ${userId} has no permission to delete the virtual device ${vd.id}.`,
          field: "userId",
        },
        {
          message: `The user ${userId} has no permission to delete the virtual device ${vd.id}.`,
          field: "virtualDeviceId",
        },
      ],
    });
  }

  /**
   * 判断是否可以邀请家庭成员
   * @param userId
   * @param vd
   * @returns
   */
  canInviteFamilyMember(
    userId: string,
    vd: PalAppVirtualDevice,
  ): PalAppVirtualDevice {
    const roles = this.getRoles(userId, vd);
    if (roles.includes(ResourceRole.OWNER)) {
      return vd;
    }
    throw new ForbiddenException({
      code: errCodes.VD_INVITE_FAMILY_MEMBER_FORBIDDEN,
      message: `The user ${userId} has no permission to invite family member to the virtual device ${vd.id}.`,
      details: [
        {
          message: `The user ${userId} has no permission to invite family member to the virtual device ${vd.id}.`,
          field: "userId",
        },
        {
          message: `The user ${userId} has no permission to invite family member to the virtual device ${vd.id}.`,
          field: "virtualDeviceId",
        },
      ],
    });
  }

  /**
   * 判断是否可以删除家庭成员
   * @param userId
   * @param vd
   * @returns
   */
  canDeleteFamilyMember(
    userId: string,
    vd: PalAppVirtualDevice,
  ): PalAppVirtualDevice {
    const roles = this.getRoles(userId, vd);
    if (roles.includes(ResourceRole.OWNER)) {
      return vd;
    }
    throw new ForbiddenException({
      code: errCodes.VD_INVITE_FAMILY_MEMBER_FORBIDDEN,
      message: `The user ${userId} has no permission to delete family member from the virtual device ${vd.id}.`,
      details: [
        {
          message: `The user ${userId} has no permission to delete family member from the virtual device ${vd.id}.`,
          field: "userId",
        },
        {
          message: `The user ${userId} has no permission to delete family member from the virtual device ${vd.id}.`,
          field: "virtualDeviceId",
        },
      ],
    });
  }

  /**
   * 判断是否可以更新家庭成员
   * @param userId
   * @param vd
   * @returns
   */
  canUpdateFamilyMember(
    userId: string,
    vd: PalAppVirtualDevice,
  ): PalAppVirtualDevice {
    const roles = this.getRoles(userId, vd);
    if (roles.includes(ResourceRole.OWNER)) {
      return vd;
    }
    throw new ForbiddenException({
      code: errCodes.VD_INVITE_FAMILY_MEMBER_FORBIDDEN,
      message: `The user ${userId} has no permission to update family member about the virtual device ${vd.id}.`,
      details: [
        {
          message: `The user ${userId} has no permission to update family member about the virtual device ${vd.id}.`,
          field: "userId",
        },
        {
          message: `The user ${userId} has no permission to update family member about the virtual device ${vd.id}.`,
          field: "virtualDeviceId",
        },
      ],
    });
  }

  /**
   * 判断是否可以解绑设备
   * @param userId
   * @param vd
   * @returns
   */
  canUnbind(userId: string, vd: PalAppVirtualDevice): PalAppVirtualDevice {
    const roles = this.getRoles(userId, vd);
    if (roles.includes(ResourceRole.OWNER)) {
      return vd;
    }
    throw new ForbiddenException({
      code: errCodes.VD_INVITE_FAMILY_MEMBER_FORBIDDEN,
      message: `The user ${userId} has no permission to unbind the virtual device ${vd.id}.`,
      details: [
        {
          message: `The user ${userId} has no permission to unbind the virtual device ${vd.id}.`,
          field: "userId",
        },
        {
          message: `The user ${userId} has no permission to unbind the virtual device ${vd.id}.`,
          field: "virtualDeviceId",
        },
      ],
    });
  }

  /**
   * list virtual device logs
   * @param virtualDeviceId
   * @param uid
   * @param query
   * @returns
   */
  async listVirtualDeviceLogs(
    virtualDeviceId: string,
    uid: string,
    query: PalAppListVirtualDeviceLogQuery,
  ): Promise<ListVirtualDeviceLogResult> {
    const { _sort, chatTopicIds, ...rest } = query;
    const _chatTopicIds = chatTopicIds
      ? Array.isArray(chatTopicIds)
        ? chatTopicIds
        : [chatTopicIds]
      : undefined;
    const res = await listDeviceLogsByTimeline({
      query: {
        virtualDeviceIds: [virtualDeviceId],
        userIds: [uid],
        ...(_sort && { _sort: _sort }),
        ...(_chatTopicIds && { chatTopicIds: _chatTopicIds }),
        ...rest,
      } as ListDeviceLogsByTimelineData,
    });
    const list = res.data.map((deviceLog) =>
      PalAppVirtualDeviceLog.transToInstance(virtualDeviceId, deviceLog),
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

  async listByCharacterId(
    characterId: string,
  ): Promise<ListVirtualDeviceResult> {
    const res = await listVirtualDevices({
      query: {
        characterId,
      },
    });
    const list = res.data.map((v) => PalAppVirtualDevice.transToInstance(v));
    const count = Number(res.response.headers.get("x-total-count"));
    return {
      list,
      count,
    };
  }

  /**
   * get device log
   * @param virtualDeviceId
   * @param deviceLogId
   * @returns
   */
  async getVirtualDeviceLog(
    virtualDeviceId: string,
    deviceLogId: string,
  ): Promise<PalAppVirtualDeviceLog> {
    const res = await getPalDeviceLog({
      path: {
        deviceLogId,
      },
    });
    const log = res.data;
    if (!log.virtualDeviceIds.includes(virtualDeviceId)) {
      throw new NotFoundException({
        code: errCodes.VIRTUAL_DEVICE_LOG_NOT_FOUND,
        message: `No virtualDevice log ${deviceLogId} matching the virtual device ${virtualDeviceId} was found`,
        details: [
          {
            message: `No virtualDevice log ${deviceLogId} matching the virtual device ${virtualDeviceId} was found`,
            field: "deviceLogId",
          },
          {
            message: `No virtualDevice log ${deviceLogId} matching the virtual device ${virtualDeviceId} was found`,
            field: "virtualDeviceId",
          },
        ],
      });
    }
    return PalAppVirtualDeviceLog.transToInstance(virtualDeviceId, res.data);
  }

  /**
   * get device log from backup
   * @param virtualDeviceId
   * @param deviceLogBackupId
   * @param deviceLogId
   * @returns
   */
  async getVirtualDeviceLogFromBackup(
    virtualDeviceId: string,
    deviceLogBackupId: string,
    deviceLogId: string,
  ): Promise<PalAppVirtualDeviceLog> {
    const res = await getPalDeviceLogFromBackup({
      path: {
        deviceLogBackupId,
        deviceLogId,
      },
    });
    const log = res.data;
    if (!log.virtualDeviceIds.includes(virtualDeviceId)) {
      throw new NotFoundException({
        code: errCodes.VIRTUAL_DEVICE_LOG_NOT_FOUND,
        message: `No virtualDevice log ${deviceLogId} from backup ${deviceLogBackupId} matching the virtual device ${virtualDeviceId} was found`,
        details: [
          {
            message: `No virtualDevice log ${deviceLogId} from backup ${deviceLogBackupId} matching the virtual device ${virtualDeviceId} was found`,
            field: "deviceLogBackupId",
          },
          {
            message: `No virtualDevice log ${deviceLogId} from backup ${deviceLogBackupId} matching the virtual device ${virtualDeviceId} was found`,
            field: "deviceLogId",
          },
          {
            message: `No virtualDevice log ${deviceLogId} matching the virtual device ${virtualDeviceId} was found`,
            field: "virtualDeviceId",
          },
        ],
      });
    }
    return PalAppVirtualDeviceLog.transToInstance(virtualDeviceId, res.data);
  }

  /**
   * 判断是否可以更改聊天类型
   * @param userId
   * @param vd
   * @returns
   */
  canChangeChatType(
    userId: string,
    vd: PalAppVirtualDevice,
  ): PalAppVirtualDevice {
    const roles = this.getRoles(userId, vd);
    if (roles.includes(ResourceRole.OWNER)) {
      return vd;
    }
    throw new ForbiddenException({
      code: errCodes.VIRTUAL_DEVICE_CHANGE_CHAT_TYPE_FORBIDDEN,
      message: `The user ${userId} has no permission to change the chat type of the virtual device ${vd.id}.`,
      details: [
        {
          message: `The user ${userId} has no permission to change the chat type of the virtual device ${vd.id}.`,
          field: "userId",
        },
        {
          message: `The user ${userId} has no permission to change the chat type of the virtual device ${vd.id}.`,
          field: "virtualDeviceId",
        },
      ],
    });
  }

  /**
   * Change the chat type of a virtual device
   * @param id virtual device id
   * @param dto change virtual device chat type dto
   * @returns updated virtual device
   */
  async changeChatMode(
    id: string,
    dto: ChangeVirtualDeviceChatModeDto,
  ): Promise<PalAppVirtualDevice> {
    const { chatMode, id: resourceId } = dto;
    if (chatMode === VirtualDeviceChatMode.CHAT_TOPIC && resourceId) {
      await getChatTopic({
        path: {
          chatTopicId: resourceId,
        },
      });
    }
    if (chatMode === VirtualDeviceChatMode.POD && resourceId) {
      await getPod({
        path: {
          searchCriteria: resourceId,
        },
      });
    }
    if (chatMode === VirtualDeviceChatMode.PODCAST && resourceId) {
      await getPodcast({
        path: {
          podcastId: resourceId,
        },
      });
    }
    if (chatMode === VirtualDeviceChatMode.ALBUM && resourceId) {
      await getAlbum({
        path: {
          albumId: resourceId,
        },
      });
    }
    const res = await palChangeVirtualDeviceChatMode({
      path: {
        virtualDeviceId: id,
      },
      body: dto,
    });
    return PalAppVirtualDevice.transToInstance(res.data);
  }

  /**
   * Get playlist by id
   * @param playlistId
   * @returns [PalAppPlaylist]
   */
  async getPlaylist(playlistId: string): Promise<PalAppPlaylist> {
    const res = await getPlaylist({
      path: {
        playlistId,
      }
    });;
    return PalAppPlaylist.transToInstance(res.data);
  }

  /**
   * Update playlist by id
   * @param playlistId
   * @returns [PalAppPlaylist]
   */
  async updatePlaylist(playlistId: string, dto: PalAppUpdatePlaylistSettingDto): Promise<PalAppPlaylist> {
    const res = await updatePlaylist({
      path: {
        playlistId,
      },
      body: dto,
    });
    return PalAppPlaylist.transToInstance(res.data);
  }
}
