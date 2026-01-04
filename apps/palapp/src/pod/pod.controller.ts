import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Query,
  Res,
  UseGuards,
} from "@nestjs/common";
import {
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiNoContentResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from "@nestjs/swagger";
import { Response } from "express";

import { VirtualDevicePermissionCheck } from "src/virtual-device/decorators/virtual-device-permission-check.decorator";

import { PalAppCreatePodDto } from "./dto/create-pod.dto";
import { PalAppInvitePodDto } from "./dto/invite-pod.dto";
import { PalAppListPodMembersQuery } from "./dto/list-pod-members.dto";
import { PalAppListPodsQuery } from "./dto/list-pods.dto";
import { PalAppSetPodOwnerDto } from "./dto/set-pod-owner.dto";
import { PalAppUpdatePodMemberAliasDto } from "./dto/update-pod-member-alias.dto";
import { PalAppUpdatePodDto } from "./dto/update-pod.dto";
import { PalAppPodMember } from "./entities/pod-member.entity";
import { PalAppPod } from "./entities/pod.entity";
import { PodOwnershipGuard } from "./pod-ownership.guard";
import { PodService } from "./pod.service";

@ApiTags("virtual-devices")
@ApiBearerAuth()
@Controller("virtual-devices/:virtualDeviceId")
@UseGuards(PodOwnershipGuard)
export class PodController {
  constructor(private readonly podService: PodService) {}

  /**
   * Create pod
   */
  @ApiOperation({ operationId: "createPod" })
  @ApiCreatedResponse({
    description: "The pod has been successfully created.",
    type: PalAppPod,
  })
  @VirtualDevicePermissionCheck({
    dataPath: ["owner", "me.virtualDevice", "me.inviter"],
  })
  @Post("pods")
  create(
    @Param("virtualDeviceId") virtualDeviceId: string,
    @Body() createDto: PalAppCreatePodDto,
  ) {
    return this.podService.createPod(virtualDeviceId, createDto);
  }

  /**
   * List pods
   */
  @ApiOperation({ operationId: "listPods" })
  @ApiOkResponse({
    description: "The pods have been successfully retrieved.",
    type: [PalAppPod],
  })
  @VirtualDevicePermissionCheck({
    dataPath: ["owner", "me.virtualDevice", "me.inviter"],
  })
  @Get("pods")
  async list(
    @Param("virtualDeviceId") virtualDeviceId: string,
    @Query() query: PalAppListPodsQuery,
    @Res({ passthrough: true }) res: Response,
  ) {
    const { count, list } = await this.podService.listPods(
      virtualDeviceId,
      query,
    );
    res.set({ "X-Total-Count": count.toString() });
    return list;
  }

  /**
   * Get pod detail
   */
  @ApiOperation({ operationId: "getPod" })
  @ApiOkResponse({
    description: "The pod has been successfully retrieved.",
    type: PalAppPod,
  })
  @VirtualDevicePermissionCheck({
    dataPath: ["owner", "me.virtualDevice", "me.inviter"],
  })
  @Get("pods/:searchCriteria")
  getDetail(
    @Param("virtualDeviceId") virtualDeviceId: string,
    @Param("searchCriteria") searchCriteria: string,
  ) {
    return this.podService.getPod(virtualDeviceId, searchCriteria);
  }

  /**
   * List pod members
   */
  @ApiOperation({ operationId: "listPodMembers" })
  @ApiOkResponse({
    description: "The pod members have been successfully retrieved.",
    type: [PalAppPodMember],
  })
  @VirtualDevicePermissionCheck({ dataPath: ["virtualDevice", "inviter"] })
  @Get("pods/:searchCriteria/members")
  async listMembers(
    @Param("virtualDeviceId") virtualDeviceId: string,
    @Param("searchCriteria") searchCriteria: string,
    @Query() query: PalAppListPodMembersQuery,
    @Res({ passthrough: true }) res: Response,
  ) {
    const { count, list } = await this.podService.listPodMembers(
      virtualDeviceId,
      searchCriteria,
      query,
    );
    res.set({ "X-Total-Count": count.toString() });
    return list;
  }

  /**
   * Get pod member detail
   */
  @ApiOperation({ operationId: "getPodMember" })
  @ApiOkResponse({
    description: "The pod member has been successfully retrieved.",
    type: PalAppPodMember,
  })
  @VirtualDevicePermissionCheck({ dataPath: ["virtualDevice", "inviter"] })
  @Get("pods/:searchCriteria/members/:memberId")
  getMember(
    @Param("virtualDeviceId") virtualDeviceId: string,
    @Param("searchCriteria") searchCriteria: string,
    @Param("memberId") memberId: string,
  ) {
    return this.podService.getPodMember(
      virtualDeviceId,
      searchCriteria,
      memberId,
    );
  }

  /**
   * Update pod
   */
  @ApiOperation({ operationId: "updatePod" })
  @ApiOkResponse({
    description: "The pod has been successfully updated.",
    type: PalAppPod,
  })
  @VirtualDevicePermissionCheck({
    dataPath: ["owner", "me.virtualDevice", "me.inviter"],
  })
  @Patch("pods/:searchCriteria")
  update(
    @Param("virtualDeviceId") virtualDeviceId: string,
    @Param("searchCriteria") searchCriteria: string,
    @Body() updateDto: PalAppUpdatePodDto,
  ) {
    return this.podService.updatePod(
      virtualDeviceId,
      searchCriteria,
      updateDto,
    );
  }

  /**
   * Delete pod
   */
  @ApiOperation({ operationId: "deletePod" })
  @ApiNoContentResponse({
    description: "The pod has been successfully deleted.",
  })
  @HttpCode(HttpStatus.NO_CONTENT)
  @Delete("pods/:searchCriteria")
  delete(
    @Param("virtualDeviceId") virtualDeviceId: string,
    @Param("searchCriteria") searchCriteria: string,
  ) {
    return this.podService.deletePod(virtualDeviceId, searchCriteria);
  }

  /**
   * Set pod owner
   */
  @ApiOperation({ operationId: "setPodOwner" })
  @ApiOkResponse({
    description: "The pod owner has been successfully updated.",
    type: PalAppPod,
  })
  @ApiNoContentResponse({
    description: "The new owner is already the current owner.",
  })
  @HttpCode(HttpStatus.OK)
  @VirtualDevicePermissionCheck({
    dataPath: ["owner", "me.virtualDevice", "me.inviter"],
  })
  @Post("pods/:searchCriteria/@setOwner")
  async setOwner(
    @Param("virtualDeviceId") virtualDeviceId: string,
    @Param("searchCriteria") searchCriteria: string,
    @Body() setPodOwnerDto: PalAppSetPodOwnerDto,
    @Res({ passthrough: true }) res: any,
  ) {
    const result = await this.podService.setPodOwner(
      virtualDeviceId,
      searchCriteria,
      setPodOwnerDto,
    );
    if (result === null) {
      res.status(HttpStatus.NO_CONTENT);
      return;
    }
    return result;
  }

  /**
   * Join pod
   */
  @ApiOperation({ operationId: "joinPod" })
  @ApiOkResponse({
    description: "The virtual device has successfully joined the pod.",
    type: PalAppPodMember,
  })
  @VirtualDevicePermissionCheck({ dataPath: ["virtualDevice", "inviter"] })
  @HttpCode(HttpStatus.OK)
  @Post("pods/:searchCriteria/@join")
  join(
    @Param("virtualDeviceId") virtualDeviceId: string,
    @Param("searchCriteria") searchCriteria: string,
  ) {
    return this.podService.joinPod(virtualDeviceId, searchCriteria);
  }

  /**
   * Cancel pod join request
   */
  @ApiOperation({ operationId: "cancelPodJoin" })
  @ApiNoContentResponse({
    description: "The pod join request has been successfully cancelled.",
  })
  @HttpCode(HttpStatus.NO_CONTENT)
  @Post("pods/:searchCriteria/@cancel")
  cancelJoin(
    @Param("virtualDeviceId") virtualDeviceId: string,
    @Param("searchCriteria") searchCriteria: string,
  ) {
    return this.podService.cancelPodJoin(virtualDeviceId, searchCriteria);
  }

  /**
   * Leave pod
   */
  @ApiOperation({ operationId: "leavePod" })
  @ApiNoContentResponse({
    description: "The virtual device has successfully left the pod.",
  })
  @HttpCode(HttpStatus.NO_CONTENT)
  @Post("pods/:searchCriteria/@leave")
  leave(
    @Param("virtualDeviceId") virtualDeviceId: string,
    @Param("searchCriteria") searchCriteria: string,
  ) {
    return this.podService.leavePod(virtualDeviceId, searchCriteria);
  }

  /**
   * Update pod member alias
   */
  @ApiOperation({ operationId: "updatePodMemberAlias" })
  @ApiOkResponse({
    description: "The pod member alias has been successfully updated.",
    type: PalAppPodMember,
  })
  @HttpCode(HttpStatus.OK)
  @Post("pods/:searchCriteria/@alias")
  @VirtualDevicePermissionCheck({ dataPath: ["virtualDevice", "inviter"] })
  updateMemberAlias(
    @Param("virtualDeviceId") virtualDeviceId: string,
    @Param("searchCriteria") searchCriteria: string,
    @Body() updateAliasDto: PalAppUpdatePodMemberAliasDto,
  ) {
    return this.podService.updatePodMemberAlias(
      virtualDeviceId,
      searchCriteria,
      updateAliasDto,
    );
  }

  /**
   * Accept pod join request
   */
  @ApiOperation({ operationId: "podAcceptJoin" })
  @ApiOkResponse({
    description: "The pod join request has been successfully accepted.",
    type: PalAppPodMember,
  })
  @HttpCode(HttpStatus.OK)
  @VirtualDevicePermissionCheck({ dataPath: ["virtualDevice", "inviter"] })
  @Post("pods/:searchCriteria/members/:memberId/@accept")
  acceptJoin(
    @Param("virtualDeviceId") virtualDeviceId: string,
    @Param("searchCriteria") searchCriteria: string,
    @Param("memberId") memberId: string,
  ) {
    return this.podService.podAcceptJoin(
      virtualDeviceId,
      searchCriteria,
      memberId,
    );
  }

  /**
   * Reject pod join request
   */
  @ApiOperation({ operationId: "podRejectJoin" })
  @ApiOkResponse({
    description: "The pod join request has been successfully rejected.",
    type: PalAppPodMember,
  })
  @HttpCode(HttpStatus.OK)
  @VirtualDevicePermissionCheck({ dataPath: ["virtualDevice", "inviter"] })
  @Post("pods/:searchCriteria/members/:memberId/@reject")
  rejectJoin(
    @Param("virtualDeviceId") virtualDeviceId: string,
    @Param("searchCriteria") searchCriteria: string,
    @Param("memberId") memberId: string,
  ) {
    return this.podService.podRejectJoin(
      virtualDeviceId,
      searchCriteria,
      memberId,
    );
  }

  /**
   * Invite to pod by digitalId
   */
  @ApiOperation({ operationId: "invitePod" })
  @ApiOkResponse({
    description: "The invitation has been successfully sent.",
    type: PalAppPodMember,
  })
  @HttpCode(HttpStatus.OK)
  @VirtualDevicePermissionCheck({ dataPath: ["virtualDevice", "inviter"] })
  @Post("pods/:searchCriteria/@inviteByDigitalId")
  invite(
    @Param("virtualDeviceId") virtualDeviceId: string,
    @Param("searchCriteria") searchCriteria: string,
    @Body() inviteDto: PalAppInvitePodDto,
  ) {
    return this.podService.invitePod(
      virtualDeviceId,
      searchCriteria,
      inviteDto,
    );
  }

  /**
   * Get recent invite list
   */
  @ApiOperation({ operationId: "recentInviteListPodMember" })
  @ApiOkResponse({
    description: "The recent invited members have been successfully retrieved.",
    type: [PalAppPodMember],
  })
  @VirtualDevicePermissionCheck({ dataPath: ["virtualDevice", "inviter"] })
  @Get("pods/:searchCriteria/@recentInviteList")
  recentInviteList(
    @Param("virtualDeviceId") virtualDeviceId: string,
    @Param("searchCriteria") searchCriteria: string,
  ) {
    return this.podService.recentInviteListPodMember(
      virtualDeviceId,
      searchCriteria,
    );
  }

  /**
   * Accept pod invitation
   */
  @ApiOperation({ operationId: "acceptInvite" })
  @ApiOkResponse({
    description: "The pod invitation has been successfully accepted.",
    type: PalAppPodMember,
  })
  @HttpCode(HttpStatus.OK)
  @VirtualDevicePermissionCheck({ dataPath: ["virtualDevice", "inviter"] })
  @Post("pods/:searchCriteria/@accept")
  acceptInvite(
    @Param("virtualDeviceId") virtualDeviceId: string,
    @Param("searchCriteria") searchCriteria: string,
  ) {
    return this.podService.acceptInvite(virtualDeviceId, searchCriteria);
  }

  /**
   * Reject pod invitation
   */
  @ApiOperation({ operationId: "rejectInvite" })
  @ApiOkResponse({
    description: "The pod invitation has been successfully rejected.",
    type: PalAppPodMember,
  })
  @HttpCode(HttpStatus.OK)
  @VirtualDevicePermissionCheck({ dataPath: ["virtualDevice", "inviter"] })
  @Post("pods/:searchCriteria/@reject")
  rejectInvite(
    @Param("virtualDeviceId") virtualDeviceId: string,
    @Param("searchCriteria") searchCriteria: string,
  ) {
    return this.podService.rejectInvite(virtualDeviceId, searchCriteria);
  }

  /**
   * Cancel pod invitation
   */
  @ApiOperation({ operationId: "cancelInvitePod" })
  @ApiNoContentResponse({
    description: "The pod invitation has been successfully cancelled.",
  })
  @HttpCode(HttpStatus.NO_CONTENT)
  @Post("pods/:searchCriteria/members/:memberId/@cancel")
  cancelInvite(
    @Param("virtualDeviceId") virtualDeviceId: string,
    @Param("searchCriteria") searchCriteria: string,
    @Param("memberId") memberId: string,
  ) {
    return this.podService.cancelInvitePod(
      virtualDeviceId,
      searchCriteria,
      memberId,
    );
  }

  /**
   * Delete pod member
   */
  @ApiOperation({ operationId: "deletePodMember" })
  @ApiNoContentResponse({
    description: "The pod member has been successfully removed.",
  })
  @HttpCode(HttpStatus.NO_CONTENT)
  @Delete("pods/:searchCriteria/members/:memberId")
  deleteMember(
    @Param("virtualDeviceId") virtualDeviceId: string,
    @Param("searchCriteria") searchCriteria: string,
    @Param("memberId") memberId: string,
  ) {
    return this.podService.deletePodMember(
      virtualDeviceId,
      searchCriteria,
      memberId,
    );
  }
}
