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
  Req,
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
import { Request, Response } from "express";

import { errCodes } from "src/common";

import { CreatePodMemberDto } from "./dto/create-pod-member.dto";
import { ListPodMemberQuery } from "./dto/list-pod-member.dto";
import { RecentInviteListQuery } from "./dto/recent-invite-list.dto";
import { UpdatePodMemberDto } from "./dto/update-pod-member.dto";
import { PodMember } from "./entities/pod-member.entity";
import { PodMemberComplianceService } from "./pod-member-compliance.service";
import { PodMemberService } from "./pod-member.service";

@ApiTags("pod-members")
@ApiBearerAuth()
@Controller("pod-members")
export class PodMemberController {
  constructor(
    private readonly podMemberService: PodMemberService,
    private readonly complianceService: PodMemberComplianceService,
  ) {}

  /**
   * Create PodMember
   */
  @ApiOperation({ operationId: "createPodMember" })
  @ApiCreatedResponse({
    description: "The pod member has been successfully created.",
    type: PodMember,
  })
  @Post()
  async create(@Body() createDto: CreatePodMemberDto, @Req() req: Request) {
    const podMember = await this.podMemberService.create(createDto);

    // 只有来自 palapp 的请求才需要合规检查
    const source = req.headers["x-source"] || req.headers["X-Source"];
    if (source === "palapp") {
      await this.complianceService.triggerComplianceCheck(
        podMember.id,
        createDto,
      );
    }

    return podMember;
  }

  /**
   * List PodMembers
   */
  @ApiOperation({ operationId: "listPodMembers" })
  @ApiOkResponse({
    description: "A paged array of pod member.",
    type: [PodMember],
  })
  @Get()
  async list(@Query() query: ListPodMemberQuery, @Res() res: Response) {
    const data = await this.podMemberService.list(query);

    if (query._count) {
      const count = await this.podMemberService.count(query);
      res.set({ "X-Total-Count": count.toString() }).json(data);
    } else {
      res.json(data);
    }

    return data;
  }

  /**
   * Get recent invite list
   */
  @ApiOperation({ operationId: "getRecentInviteList" })
  @ApiOkResponse({
    description: "Recent invited members.",
    type: [PodMember],
  })
  @Get("@recentInviteList")
  async getRecentInviteList(@Query() query: RecentInviteListQuery) {
    return await this.podMemberService.getRecentInviteList(query);
  }

  /**
   * Find PodMember by id
   */
  @ApiOperation({ operationId: "getPodMember" })
  @ApiOkResponse({
    description: "The pod member with expected id.",
    type: PodMember,
  })
  @Get(":memberId")
  async get(@Param("memberId") memberId: string) {
    const podMember = await this.podMemberService.get(memberId);
    if (!podMember)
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
    return podMember;
  }

  /**
   * Update PodMember
   */
  @ApiOperation({ operationId: "updatePodMember" })
  @ApiOkResponse({
    description: "The pod member updated.",
    type: PodMember,
  })
  @Patch(":memberId")
  async update(
    @Param("memberId") memberId: string,
    @Body() updateDto: UpdatePodMemberDto,
    @Req() req: Request,
  ) {
    const podMemberOrigin = await this.podMemberService.get(memberId);
    if (!podMemberOrigin)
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

    const podMemberUpdated = await this.podMemberService.update(
      memberId,
      updateDto,
    );

    // 只有来自 palapp 的请求才需要合规检查
    const source = req.headers["x-source"] || req.headers["X-Source"];
    if (source === "palapp") {
      await this.complianceService.triggerComplianceCheck(
        podMemberUpdated.id,
        updateDto,
      );
    }

    return podMemberUpdated;
  }

  /**
   * Delete PodMember
   */
  @ApiOperation({ operationId: "deletePodMember" })
  @ApiNoContentResponse({ description: "No content." })
  @HttpCode(HttpStatus.NO_CONTENT)
  @Delete(":memberId")
  async delete(@Param("memberId") memberId: string) {
    await this.podMemberService.delete(memberId);
  }

  /**
   * 用户接受邀请
   */
  @ApiOperation({ operationId: "approvePodMember" })
  @ApiOkResponse({
    description: "The pod member has been successfully approved by user.",
    type: PodMember,
  })
  @Post(":memberId/@userApprove")
  async userApprove(@Param("memberId") memberId: string) {
    const podMember = await this.podMemberService.userApprove(memberId);
    return podMember;
  }

  /**
   * 用户拒绝邀请
   */
  @ApiOperation({ operationId: "rejectPodMember" })
  @ApiOkResponse({
    description: "The pod member has been successfully rejected by user.",
    type: PodMember,
  })
  @Post(":memberId/@userReject")
  async userReject(@Param("memberId") memberId: string) {
    const podMember = await this.podMemberService.userReject(memberId);
    return podMember;
  }

  /**
   * 泡泡屋接受邀请
   */
  @ApiOperation({ operationId: "podApprovePodMember" })
  @ApiOkResponse({
    description: "The pod member has been successfully approved by pod.",
    type: PodMember,
  })
  @Post(":memberId/@podApprove")
  async podApprove(@Param("memberId") memberId: string) {
    const podMember = await this.podMemberService.podApprove(memberId);
    return podMember;
  }

  /**
   * 泡泡屋拒绝邀请
   */
  @ApiOperation({ operationId: "podRejectPodMember" })
  @ApiOkResponse({
    description: "The pod member has been successfully rejected by pod.",
    type: PodMember,
  })
  @Post(":memberId/@podReject")
  async podReject(@Param("memberId") memberId: string) {
    const podMember = await this.podMemberService.podReject(memberId);
    return podMember;
  }
}
