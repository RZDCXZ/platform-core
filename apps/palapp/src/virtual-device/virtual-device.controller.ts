import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  NotFoundException,
  Param,
  Patch,
  Post,
  Query,
  Request,
  Res,
} from "@nestjs/common";
import {
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiNoContentResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from "@nestjs/swagger";
import { RequestWithPassport } from "@repo/shared-module/auth/dto/passport-request.dto";
import {
  ChangeVirtualDeviceChatModeDto,
  VirtualDeviceChatMode,
} from "@repo/shared-module/virtual-device/dto/change-chat-mode";
import { Response } from "express";
import { has } from "lodash";

import { errCodes } from "src/common";

import { VirtualDevicePermissionCheck } from "./decorators/virtual-device-permission-check.decorator";
import { PalAppAcceptInviteVdFamilyMemberDto } from "./dto/accept-invite-family-member.dto";
import { PalAppCreateVirtualDeviceDto } from "./dto/create-virtual-device.dto";
import { PalAppListConversationQuery } from "./dto/list-conversation.dto";
import { PalAppListReportQuery } from "./dto/list-report.dto";
import { PalAppListVirtualDeviceLogQuery } from "./dto/list-virtual-device-log.dto";
import { PalAppListVirtualDeviceQuery } from "./dto/list-virtual-device.dto";
import { PalAppRejectInviteVdFamilyMemberDto } from "./dto/reject-invite-family-member.dto";
import { SetAudioTrackDto } from "./dto/set-audio-track.dto";
import { PalAppUpdateVdFamilyMemberDto } from "./dto/update-family-member.dto";
import { PalAppUpdatePlaylistSettingDto } from "./dto/update-playlist-setting.dto";
import { PalAppUpdateVirtualDeviceDto } from "./dto/update-virtual-device.dto";
import { PalAppAchievementProgress } from "./entities/achievement-progress.entity";
import { PalAppConversation } from "./entities/conversation.entity";
import { PalAppVdInvitationResult } from "./entities/invitation.entity";
import { PalAppPlaylist } from "./entities/playlist.entity";
import { PalAppReport } from "./entities/report.entity";
import { PalAppVirtualDeviceLog } from "./entities/virtual-device-log.entity";
import {
  PalAppVdFamilyMember,
  PalAppVirtualDevice,
} from "./entities/virtual-device.entity";
import { VirtualDeviceService } from "./virtual-device.service";

@ApiTags("virtual-devices")
@ApiBearerAuth()
@Controller("virtual-devices")
export class VirtualDeviceController {
  constructor(private virtualDeviceService: VirtualDeviceService) {}

  /**
   * Create virtualDevice
   */
  @ApiOperation({ operationId: "createVirtualDevice" })
  @ApiCreatedResponse({
    description: "The virtualDevice has been successfully created.",
    type: PalAppVirtualDevice,
  })
  @VirtualDevicePermissionCheck()
  @Post()
  create(
    @Request() req: RequestWithPassport,
    @Body() createDto: PalAppCreateVirtualDeviceDto,
  ) {
    return this.virtualDeviceService.create(req.user.subject, createDto);
  }

  /**
   * List virtualDevices
   */
  @ApiOperation({ operationId: "listVirtualDevices" })
  @ApiOkResponse({
    description: "A paged array of virtualDevices.",
    type: [PalAppVirtualDevice],
  })
  @VirtualDevicePermissionCheck()
  @Get()
  async list(
    @Request() req: RequestWithPassport,
    @Query() query: PalAppListVirtualDeviceQuery,
    @Res({ passthrough: true }) res: Response,
  ) {
    const { count, list } = await this.virtualDeviceService.list(
      req.user.subject,
      query,
    );
    res.set("X-Total-Count", count.toString());
    return list;
  }

  /**
   * Find virtualDevice by id
   */
  @ApiOperation({ operationId: "getVirtualDevice" })
  @ApiOkResponse({
    description: "The virtualDevice with expected id.",
    type: PalAppVirtualDevice,
  })
  @VirtualDevicePermissionCheck()
  @Get(":virtualDeviceId")
  async get(
    @Request() req: RequestWithPassport,
    @Param("virtualDeviceId") virtualDeviceId: string,
  ) {
    const vd = await this.virtualDeviceService.get(virtualDeviceId);
    return this.virtualDeviceService.canView(req.user.subject, vd);
  }

  /**
   * Update virtualDevice
   */
  @ApiOperation({ operationId: "updateVirtualDevice" })
  @ApiOkResponse({
    description: "The virtualDevice updated.",
    type: PalAppVirtualDevice,
  })
  @VirtualDevicePermissionCheck()
  @Patch(":virtualDeviceId")
  async update(
    @Request() req: RequestWithPassport,
    @Param("virtualDeviceId") virtualDeviceId: string,
    @Body() updateDto: PalAppUpdateVirtualDeviceDto,
  ) {
    const virtualDevice = await this.virtualDeviceService.get(virtualDeviceId);
    this.virtualDeviceService.canUpdate(req.user.subject, virtualDevice);
    if (has(updateDto, "chatTopicId")) {
      // 兼容旧版本 APP，这里是切换聊天模式的逻辑
      return await this.virtualDeviceService.changeChatMode(virtualDeviceId, {
        chatMode: VirtualDeviceChatMode.CHAT_TOPIC,
        id: updateDto.chatTopicId,
      });
    }
    return await this.virtualDeviceService.update(virtualDeviceId, updateDto);
  }

  /**
   * Change virtualDevice chat mode
   */
  @ApiOperation({ operationId: "changeVirtualDeviceChatMode" })
  @ApiOkResponse({
    description: "The virtualDevice chat mode changed.",
    type: PalAppVirtualDevice,
  })
  @VirtualDevicePermissionCheck()
  @Post(":virtualDeviceId/@changeChatMode")
  @HttpCode(200)
  async changeChatMode(
    @Request() req: RequestWithPassport,
    @Param("virtualDeviceId") virtualDeviceId: string,
    @Body() changeChatModeDto: ChangeVirtualDeviceChatModeDto,
  ) {
    return this.handleChangeChatMode(req, virtualDeviceId, changeChatModeDto);
  }

  /**
   * Change virtualDevice chat type (deprecated, use changeChatMode instead)
   */
  @ApiOperation({
    operationId: "changeVirtualDeviceChatType",
    deprecated: true,
    description: "This endpoint is deprecated. Use changeChatMode instead.",
  })
  @ApiOkResponse({
    description: "The virtualDevice chat type changed.",
    type: PalAppVirtualDevice,
  })
  @VirtualDevicePermissionCheck()
  @Post(":virtualDeviceId/@changeChatType")
  @HttpCode(200)
  async changeChatType(
    @Request() req: RequestWithPassport,
    @Param("virtualDeviceId") virtualDeviceId: string,
    @Body() changeChatModeDto: ChangeVirtualDeviceChatModeDto,
  ) {
    return this.handleChangeChatMode(req, virtualDeviceId, changeChatModeDto);
  }

  private async handleChangeChatMode(
    req: RequestWithPassport,
    virtualDeviceId: string,
    changeChatModeDto: ChangeVirtualDeviceChatModeDto,
  ) {
    const virtualDevice = await this.virtualDeviceService.get(virtualDeviceId);
    this.virtualDeviceService.canChangeChatType(
      req.user.subject,
      virtualDevice,
    );
    return await this.virtualDeviceService.changeChatMode(
      virtualDeviceId,
      changeChatModeDto,
    );
  }

  /**
   * Delete virtualDevice
   */
  @ApiOperation({ operationId: "deleteVirtualDevice" })
  @ApiNoContentResponse({ description: "No content." })
  @HttpCode(HttpStatus.NO_CONTENT)
  @Delete(":virtualDeviceId")
  async delete(
    @Request() req: RequestWithPassport,
    @Param("virtualDeviceId") virtualDeviceId: string,
  ) {
    const virtualDevice = await this.virtualDeviceService.get(virtualDeviceId);
    this.virtualDeviceService.canDelete(req.user.subject, virtualDevice);
    await this.virtualDeviceService.delete(virtualDeviceId);
  }

  /**
   * List family member
   */
  @ApiOperation({ operationId: "listVdFamilyMembers" })
  @ApiOkResponse({
    description: "A array of virtual device family member.",
    type: [PalAppVdFamilyMember],
  })
  @Get(":virtualDeviceId/family-members")
  async listFamilyMembers(
    @Request() req: RequestWithPassport,
    @Param("virtualDeviceId") virtualDeviceId: string,
  ): Promise<PalAppVdFamilyMember[]> {
    const virtualDevice = await this.virtualDeviceService.get(virtualDeviceId);
    this.virtualDeviceService.canView(req.user.subject, virtualDevice);
    return await this.virtualDeviceService.listFamilyMembers(virtualDeviceId);
  }

  /**
   * Update family member
   */
  @ApiOperation({ operationId: "updateVdFamilyMember" })
  @ApiOkResponse({
    description: "The family member has been updated.",
    type: PalAppVdFamilyMember,
  })
  @Patch(":virtualDeviceId/family-members/:familyMemberId")
  async updateFamilyMember(
    @Request() req: RequestWithPassport,
    @Param("virtualDeviceId") virtualDeviceId: string,
    @Param("familyMemberId") familyMemberId: string,
    @Body() updateDto: PalAppUpdateVdFamilyMemberDto,
  ): Promise<PalAppVdFamilyMember> {
    const virtualDevice = await this.virtualDeviceService.get(virtualDeviceId);
    this.virtualDeviceService.canDeleteFamilyMember(
      req.user.subject,
      virtualDevice,
    );
    return await this.virtualDeviceService.updateFamilyMember(
      virtualDeviceId,
      familyMemberId,
      updateDto,
    );
  }

  /**
   * Delete family member
   */
  @ApiOperation({ operationId: "deleteVdFamilyMember" })
  @ApiNoContentResponse({ description: "No content." })
  @HttpCode(HttpStatus.NO_CONTENT)
  @Delete(":virtualDeviceId/family-members/:familyMemberId")
  async deleteFamilyMembe(
    @Request() req: RequestWithPassport,
    @Param("virtualDeviceId") virtualDeviceId: string,
    @Param("familyMemberId") familyMemberId: string,
  ) {
    const virtualDevice = await this.virtualDeviceService.get(virtualDeviceId);
    this.virtualDeviceService.canDeleteFamilyMember(
      req.user.subject,
      virtualDevice,
    );
    await this.virtualDeviceService.deleteFamilyMember(
      virtualDeviceId,
      familyMemberId,
    );
  }

  /**
   * Invite family member
   */
  @ApiOperation({ operationId: "inviteVdFamilyMember" })
  @ApiOkResponse({
    description: "The family member has been invited.",
    type: PalAppVdFamilyMember,
  })
  @Post(":virtualDeviceId/family-members/@invite")
  async inviteFamilyMember(
    @Request() req: RequestWithPassport,
    @Param("virtualDeviceId") virtualDeviceId: string,
  ): Promise<PalAppVdInvitationResult> {
    const virtualDevice = await this.virtualDeviceService.get(virtualDeviceId);
    this.virtualDeviceService.canInviteFamilyMember(
      req.user.subject,
      virtualDevice,
    );
    return this.virtualDeviceService.inviteFamilyMember(
      req.user.subject,
      virtualDeviceId,
    );
  }

  /**
   * accept invite family member
   */
  @ApiOperation({ operationId: "acceptInviteVdFamilyMember" })
  @ApiOkResponse({
    description: "The family member invitation has been accepted.",
    type: PalAppVdFamilyMember,
  })
  @Post(":virtualDeviceId/family-members/@accept")
  @HttpCode(HttpStatus.OK)
  async acceptInviteFamilyMember(
    @Request() req: RequestWithPassport,
    @Param("virtualDeviceId") virtualDeviceId: string,
    @Body() acceptDto: PalAppAcceptInviteVdFamilyMemberDto,
  ): Promise<PalAppVdFamilyMember> {
    return await this.virtualDeviceService.acceptInviteFamilyMember(
      req.user.subject,
      virtualDeviceId,
      acceptDto,
    );
  }

  /**
   * reject invite family member
   */
  @ApiOperation({ operationId: "rejectInviteVdFamilyMember" })
  @ApiNoContentResponse({ description: "No content." })
  @HttpCode(HttpStatus.NO_CONTENT)
  @Post(":virtualDeviceId/family-members/@reject")
  async rejectInviteFamilyMember(
    @Param("virtualDeviceId") virtualDeviceId: string,
    @Body() rejectDto: PalAppRejectInviteVdFamilyMemberDto,
  ) {
    await this.virtualDeviceService.rejectInviteFamilyMember(rejectDto);
  }

  /**
   * Get device state
   */
  @ApiOperation({ operationId: "getGearState" })
  @ApiOkResponse({
    description: "The device state with expected id",
    type: Object,
  })
  @Get(":virtualDeviceId/state")
  async getState(
    @Request() req: RequestWithPassport,
    @Param("virtualDeviceId") virtualDeviceId: string,
  ) {
    const virtualDevice = await this.virtualDeviceService.get(virtualDeviceId);
    this.virtualDeviceService.canView(req.user.subject, virtualDevice);
    if (!virtualDevice.gearId) {
      throw new NotFoundException({
        code: errCodes.DEVICE_NOT_FOUND,
        message: "No bind device found",
      });
    }
    return this.virtualDeviceService.getGearState(virtualDevice.gearId);
  }

  /**
   * List conversations
   */
  @ApiOperation({ operationId: "listConversations" })
  @ApiOkResponse({
    description: "A paged array of conversations.",
    type: [PalAppConversation],
  })
  @Get(":virtualDeviceId/conversations")
  async listConversations(
    @Request() req: RequestWithPassport,
    @Param("virtualDeviceId") virtualDeviceId: string,
    @Query() query: PalAppListConversationQuery,
  ) {
    const virtualDevice = await this.virtualDeviceService.get(virtualDeviceId);
    this.virtualDeviceService.canView(req.user.subject, virtualDevice);
    const { list } = await this.virtualDeviceService.listConversations(
      virtualDeviceId,
      req.user.subject,
      query,
    );
    return list;
  }

  /**
   * Get conversation
   */
  @ApiOperation({ operationId: "getConversation" })
  @ApiOkResponse({
    description: "The conversation with expected id.",
    type: PalAppConversation,
  })
  @Get(":virtualDeviceId/conversations/:conversationId")
  async getConversation(
    @Request() req: RequestWithPassport,
    @Param("virtualDeviceId") virtualDeviceId: string,
    @Param("conversationId") conversationId: string,
  ) {
    const virtualDevice = await this.virtualDeviceService.get(virtualDeviceId);
    this.virtualDeviceService.canView(req.user.subject, virtualDevice);
    const conversation =
      await this.virtualDeviceService.getConversation(conversationId);
    if (!conversation.virtualDeviceIds.includes(virtualDeviceId)) {
      throw new NotFoundException({
        code: errCodes.CONVERSATION_NOT_FOUND,
        message: `No conversation ${conversationId} matching the virtual device ${virtualDeviceId} was found`,
        details: [
          {
            message: `No conversation ${conversationId} matching the virtual device ${virtualDeviceId} was found`,
            field: "conversationId",
          },
          {
            message: `No conversation ${conversationId} matching the virtual device ${virtualDeviceId} was found`,
            field: "virtualDeviceId",
          },
        ],
      });
    }
    return conversation;
  }

  /**
   * Get conversation from backup
   */
  @ApiOperation({ operationId: "getConversationFromBackup" })
  @ApiOkResponse({
    description: "The conversation with expected id.",
    type: PalAppConversation,
  })
  @Get(
    ":virtualDeviceId/conversations/backups/:deviceLogBackupId/device-logs/:conversationId",
  )
  async getConversationFromBackup(
    @Request() req: RequestWithPassport,
    @Param("virtualDeviceId") virtualDeviceId: string,
    @Param("deviceLogBackupId") deviceLogBackupId: string,
    @Param("conversationId") conversationId: string,
  ) {
    const virtualDevice = await this.virtualDeviceService.get(virtualDeviceId);
    this.virtualDeviceService.canView(req.user.subject, virtualDevice);
    const conversation =
      await this.virtualDeviceService.getConversationFromBackup(
        deviceLogBackupId,
        conversationId,
      );
    if (!conversation.virtualDeviceIds.includes(virtualDeviceId)) {
      throw new NotFoundException({
        code: errCodes.CONVERSATION_NOT_FOUND,
        message: `No conversation ${conversationId} from backup ${deviceLogBackupId} matching the virtual device ${virtualDeviceId} was found`,
        details: [
          {
            message: `No conversation ${conversationId} from backup ${deviceLogBackupId} matching the virtual device ${virtualDeviceId} was found`,
            field: "conversationId",
          },
          {
            message: `No conversation ${conversationId} from backup ${deviceLogBackupId} matching the virtual device ${virtualDeviceId} was found`,
            field: "virtualDeviceId",
          },
          {
            message: `No conversation ${conversationId} from backup ${deviceLogBackupId} matching the virtual device ${virtualDeviceId} was found`,
            field: "deviceLogBackupId",
          },
        ],
      });
    }
    return conversation;
  }

  /**
   * List reports
   */
  @ApiOperation({ operationId: "listReports" })
  @ApiOkResponse({
    description: "A paged array of reports.",
    type: [PalAppReport],
  })
  @VirtualDevicePermissionCheck({ dataPath: "virtualDevice" })
  @Get(":virtualDeviceId/reports")
  async listReports(
    @Request() req: RequestWithPassport,
    @Param("virtualDeviceId") virtualDeviceId: string,
    @Query() query: PalAppListReportQuery,
    @Res({ passthrough: true }) res: Response,
  ) {
    const virtualDevice = await this.virtualDeviceService.get(virtualDeviceId);
    this.virtualDeviceService.canView(req.user.subject, virtualDevice);
    const { count, list } = await this.virtualDeviceService.listReports(
      virtualDeviceId,
      req.user.subject,
      query,
    );
    if (query._count) {
      res.set({ "X-Total-Count": count.toString() });
    }
    return list;
  }

  /**
   * Get report
   */
  @ApiOperation({ operationId: "getReport" })
  @ApiOkResponse({
    description: "The report with expected id.",
    type: PalAppReport,
  })
  @VirtualDevicePermissionCheck({ dataPath: "virtualDevice" })
  @Get(":virtualDeviceId/reports/:reportId")
  async getReport(
    @Request() req: RequestWithPassport,
    @Param("virtualDeviceId") virtualDeviceId: string,
    @Param("reportId") reportId: string,
  ) {
    const virtualDevice = await this.virtualDeviceService.get(virtualDeviceId);
    this.virtualDeviceService.canView(req.user.subject, virtualDevice);
    const report = await this.virtualDeviceService.getReport(reportId);
    if (report.virtualDevice.id !== virtualDeviceId) {
      throw new NotFoundException({
        code: errCodes.CONVERSATION_NOT_FOUND,
        message: `No report ${reportId} matching the virtual device ${virtualDeviceId} was found`,
        details: [
          {
            message: `No report ${reportId} matching the virtual device ${virtualDeviceId} was found`,
            field: "reportId",
          },
          {
            message: `No report ${reportId} matching the virtual device ${virtualDeviceId} was found`,
            field: "virtualDeviceId",
          },
        ],
      });
    }
    return report;
  }

  /**
   * List achievement progress
   */
  @ApiOperation({ operationId: "listAchievementProgress" })
  @ApiOkResponse({
    description: "A paged array of achievement progress.",
    type: [PalAppAchievementProgress],
  })
  @VirtualDevicePermissionCheck({ dataPath: "virtualDevice" })
  @Get(":virtualDeviceId/achievements")
  async listAchievementProgress(
    @Request() req: RequestWithPassport,
    @Param("virtualDeviceId") virtualDeviceId: string,
    @Res({ passthrough: true }) res: Response,
  ) {
    const virtualDevice = await this.virtualDeviceService.get(virtualDeviceId);
    this.virtualDeviceService.canView(req.user.subject, virtualDevice);
    const { count, list } =
      await this.virtualDeviceService.listAchievementProgress(
        virtualDeviceId,
        req.user.subject,
      );

    res.set({ "X-Total-Count": count.toString() });

    return list;
  }

  /**
   * Get achievement progress
   */
  @ApiOperation({ operationId: "getAchievementProgress" })
  @ApiOkResponse({
    description: "The achievement progress with expected id.",
    type: PalAppAchievementProgress,
  })
  @VirtualDevicePermissionCheck({ dataPath: "virtualDevice" })
  @Get(":virtualDeviceId/achievements/:achievementProgressId")
  async getAchievementProgress(
    @Request() req: RequestWithPassport,
    @Param("virtualDeviceId") virtualDeviceId: string,
    @Param("achievementProgressId") achievementProgressId: string,
  ) {
    const virtualDevice = await this.virtualDeviceService.get(virtualDeviceId);
    this.virtualDeviceService.canView(req.user.subject, virtualDevice);
    const achievementProgress =
      await this.virtualDeviceService.getAchievementProgress(
        achievementProgressId,
      );
    if (achievementProgress.virtualDevice.id !== virtualDeviceId) {
      throw new NotFoundException({
        code: errCodes.CONVERSATION_NOT_FOUND,
        message: `No achievement progress ${achievementProgressId} matching the virtual device ${virtualDeviceId} was found`,
        details: [
          {
            message: `No achievement progress ${achievementProgressId} matching the virtual device ${virtualDeviceId} was found`,
            field: "achievementProgressId",
          },
          {
            message: `No achievement progress ${achievementProgressId} matching the virtual device ${virtualDeviceId} was found`,
            field: "virtualDeviceId",
          },
        ],
      });
    }
    return achievementProgress;
  }

  /**
   * 解绑设备
   *
   * @param setupDto - 设备认证信息
   * @returns
   */
  @ApiBearerAuth()
  @ApiOperation({ operationId: "unbindDevice" })
  @ApiNoContentResponse({ description: "No content." })
  @HttpCode(HttpStatus.NO_CONTENT)
  @Post(":virtualDeviceId/@unbind")
  async unbind(
    @Request() req: RequestWithPassport,
    @Param("virtualDeviceId") virtualDeviceId: string,
  ) {
    const virtualDevice = await this.virtualDeviceService.get(virtualDeviceId);
    this.virtualDeviceService.canUnbind(req.user.subject, virtualDevice);
    await this.virtualDeviceService.unbind(virtualDeviceId);
  }

  /**
   * Get virtualDevice logs
   */
  @ApiOperation({ operationId: "listVirtualDeviceLogs" })
  @ApiOkResponse({
    description: "logs of a virtual device.",
    type: [PalAppVirtualDeviceLog],
  })
  @Get(":virtualDeviceId/logs")
  async listVirtualDeviceLogs(
    @Request() req: RequestWithPassport,
    @Param("virtualDeviceId") virtualDeviceId: string,
    @Query() query: PalAppListVirtualDeviceLogQuery,
    @Res() res: Response,
  ) {
    const virtualDevice = await this.virtualDeviceService.get(virtualDeviceId);
    this.virtualDeviceService.canView(req.user.subject, virtualDevice);
    const { list, count } =
      await this.virtualDeviceService.listVirtualDeviceLogs(
        virtualDeviceId,
        req.user.subject,
        query,
      );
    if (query._count) {
      res.set({ "X-Total-Count": count.toString() }).json(list);
    } else {
      res.json(list);
    }
    return list;
  }

  /**
   * Get virtualDevice log
   */
  @ApiOperation({ operationId: "getVirtualDeviceLog" })
  @ApiOkResponse({
    description: "The virtualDevice log with expected id.",
    type: PalAppVirtualDeviceLog,
  })
  @Get(":virtualDeviceId/logs/:deviceLogId")
  async getVirtualDeviceLog(
    @Request() req: RequestWithPassport,
    @Param("virtualDeviceId") virtualDeviceId: string,
    @Param("deviceLogId") deviceLogId: string,
  ) {
    const virtualDevice = await this.virtualDeviceService.get(virtualDeviceId);
    this.virtualDeviceService.canView(req.user.subject, virtualDevice);
    const deviceLog = await this.virtualDeviceService.getVirtualDeviceLog(
      virtualDeviceId,
      deviceLogId,
    );
    return deviceLog;
  }

  /**
   * Get virtualDevice log from backup
   */
  @ApiOperation({ operationId: "getVirtualDeviceLogFromBackup" })
  @ApiOkResponse({
    description: "The virtualDevice log with expected id.",
    type: PalAppVirtualDeviceLog,
  })
  @Get(
    ":virtualDeviceId/logs/backups/:deviceLogBackupId/device-logs/:deviceLogId",
  )
  async getVirtualDeviceLogFromBackup(
    @Request() req: RequestWithPassport,
    @Param("virtualDeviceId") virtualDeviceId: string,
    @Param("deviceLogBackupId") deviceLogBackupId: string,
    @Param("deviceLogId") deviceLogId: string,
  ) {
    const virtualDevice = await this.virtualDeviceService.get(virtualDeviceId);
    this.virtualDeviceService.canView(req.user.subject, virtualDevice);
    const deviceLog =
      await this.virtualDeviceService.getVirtualDeviceLogFromBackup(
        virtualDeviceId,
        deviceLogBackupId,
        deviceLogId,
      );

    return deviceLog;
  }

  /**
   * Get playlist
   */
  @ApiOperation({ operationId: "getPlaylist" })
  @ApiOkResponse({
    description: "The playlist with expected id.",
    type: PalAppPlaylist,
  })
  @VirtualDevicePermissionCheck({ dataPath: "virtualDevice" })
  @Get(":virtualDeviceId/playlist")
  async getPlaylist(
    @Request() req: RequestWithPassport,
    @Param("virtualDeviceId") virtualDeviceId: string,
  ) {
    const virtualDevice = await this.virtualDeviceService.get(virtualDeviceId);
    this.virtualDeviceService.canView(req.user.subject, virtualDevice);
    if (!virtualDevice.playlistId) {
      return null;
    }
    const playlist = await this.virtualDeviceService.getVdPlaylist(
      virtualDevice.playlistId,
    );
    return playlist;
  }

  /**
   * Update playlist setting
   */
  @ApiOperation({ operationId: "updatePlaylistSetting" })
  @ApiOkResponse({
    description: "The playlist has been updated.",
    type: PalAppPlaylist,
  })
  @VirtualDevicePermissionCheck({ dataPath: "virtualDevice" })
  @Patch(":virtualDeviceId/playlist/@updateSetting")
  async updatePlaylistSetting(
    @Request() req: RequestWithPassport,
    @Param("virtualDeviceId") virtualDeviceId: string,
    @Body() dto: PalAppUpdatePlaylistSettingDto,
  ) {
    const virtualDevice = await this.virtualDeviceService.get(virtualDeviceId);
    this.virtualDeviceService.canView(req.user.subject, virtualDevice);
    if (!virtualDevice.playlistId) {
      return null;
    }
    const playlist = await this.virtualDeviceService.updatePlaylist(
      virtualDevice.playlistId,
      dto,
    );
    return playlist;
  }

  /**
   * Set audio track for playlist
   */
  @ApiOperation({ operationId: "setPlaylistAudioTrack" })
  @ApiOkResponse({
    description: "The audio track of playlist has been set",
    type: PalAppPlaylist,
  })
  @Post(":virtualDeviceId/playlist/@setAudioTrack")
  async setAudioTrack(
    @Param("virtualDeviceId") virtualDeviceId: string,
    @Body() dto: SetAudioTrackDto,
  ) {
    return await this.virtualDeviceService.setAudioTrack(virtualDeviceId, dto);
  }
}
