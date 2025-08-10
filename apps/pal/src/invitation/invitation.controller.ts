import {
  BadRequestException,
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
  UseInterceptors,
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

import { RequestWithPassport } from "@repo/shared-module/auth/dto/passport-request.dto";

import { errCodes } from "src/common";
import { DeviceLogType } from "src/device-log";
import { DeviceLogInterceptor } from "src/device-log/device-log.interceptor";
import { CreateDeviceLogVdInvitationDto } from "src/device-log/dto/create-device-log-vd-invitation.dto";
import { VdInvitationType } from "src/device-log/entities/payload-vd-invitation.entity";
import { LogRecord, setDeviceLogContext } from "src/lib/log";
import { VirtualDeviceService } from "src/virtual-device";

import { CreateInvitationDto } from "./dto/create-invitation.dto";
import { ListInvitationQuery } from "./dto/list-invitation.dto";
import {
  AcceptInvitationDto,
  RejectInvitationDto,
} from "./dto/operate-invitation.dto";
import { UpdateInvitationDto } from "./dto/update-invitation.dto";
import { Invitation } from "./entities/invitation.entity";
import { InvitationService } from "./invitation.service";

@ApiTags("invitations")
@ApiBearerAuth()
@Controller("invitations")
@UseInterceptors(DeviceLogInterceptor)
export class InvitationController {
  constructor(
    private readonly invitationService: InvitationService,
    private readonly virtualDeviceService: VirtualDeviceService,
  ) {}

  /**
   * Create invitation
   */
  @ApiOperation({ operationId: "createInvitation" })
  @ApiCreatedResponse({
    description: "The invitation has been successfully created.",
    type: Invitation,
  })
  @Post()
  @LogRecord({
    type: DeviceLogType.VD_INVITATION,
  })
  async create(
    @Request() req: RequestWithPassport,
    @Body() createDto: CreateInvitationDto,
    @Res() res: Response,
  ) {
    const { createBy = req.user.subject, virtualDeviceId } = createDto;

    // 校验一下 virtual device 是否存在
    const virtualDevice = await this.virtualDeviceService.get(virtualDeviceId);
    if (!virtualDevice) {
      throw new NotFoundException({
        code: errCodes.VIRTUAL_DEVICE_NOT_FOUND,
        message: `Virtual device ${virtualDeviceId} not found.`,
        details: [
          {
            field: "virtualDeviceId",
            message: `Virtual device ${virtualDeviceId} not found.`,
          },
        ],
      });
    }

    const invitation = await this.invitationService.create({
      ...createDto,
      createBy,
    });

    const deviceLogContext: Omit<
      CreateDeviceLogVdInvitationDto,
      "userId" | "source"
    > = {
      userIds: [virtualDevice.uid],
      virtualDeviceIds: [virtualDevice.id],
      gearIds: [virtualDevice.gearId],
      characterIds: [virtualDevice.characterId],
      chatTopicIds: [virtualDevice.chatTopicId],
      payload: {
        virtualDeviceId: virtualDevice.id,
        invitationId: invitation.id,
        type: VdInvitationType.NEW,
      },
    };
    setDeviceLogContext(res, deviceLogContext);
    res.json(invitation);

    return invitation;
  }

  /**
   * List invitations
   */
  @ApiOperation({ operationId: "listInvitations" })
  @ApiOkResponse({
    description: "A paged array of invitations.",
    type: [Invitation],
  })
  @Get()
  async list(@Query() query: ListInvitationQuery, @Res() res: Response) {
    const data = await this.invitationService.list(query);

    if (query._count) {
      const count = await this.invitationService.count(query);
      res.set({ "X-Total-Count": count.toString() }).json(data);
    } else {
      res.json(data);
    }

    return data;
  }

  /**
   * Find invitation by id
   */
  @ApiOperation({ operationId: "getInvitation" })
  @ApiOkResponse({
    description: "The invitation with expected id.",
    type: Invitation,
  })
  @Get(":invitationId")
  async get(@Param("invitationId") invitationId: string) {
    const invitation = await this.invitationService.get(invitationId);
    if (!invitation)
      throw new NotFoundException({
        code: errCodes.INVITATION_NOT_FOUND,
        message: `Invitation ${invitationId} not found.`,
        details: [
          {
            field: "invitationId",
            message: `Invitation ${invitationId} not found.`,
          },
        ],
      });
    return invitation;
  }

  /**
   * Update invitation
   */
  @ApiOperation({ operationId: "updateInvitation" })
  @ApiOkResponse({
    description: "The invitation updated.",
    type: Invitation,
  })
  @Patch(":invitationId")
  async update(
    @Param("invitationId") invitationId: string,
    @Body() updateDto: UpdateInvitationDto,
  ) {
    const invitation = await this.invitationService.update(
      invitationId,
      updateDto,
    );
    if (!invitation)
      throw new NotFoundException({
        code: errCodes.INVITATION_NOT_FOUND,
        message: `Invitation ${invitationId} not found.`,
        details: [
          {
            field: "invitationId",
            message: `Invitation ${invitationId} not found.`,
          },
        ],
      });
    return invitation;
  }

  /**
   * Delete invitation
   */
  @ApiOperation({ operationId: "deleteInvitation" })
  @ApiNoContentResponse({ description: "No content." })
  @HttpCode(HttpStatus.NO_CONTENT)
  @Delete(":invitationId")
  @LogRecord({
    type: DeviceLogType.VD_INVITATION,
  })
  async delete(
    @Param("invitationId") invitationId: string,
    @Res() res: Response,
  ) {
    const invitation = await this.invitationService.delete(invitationId);

    const virtualDevice = await this.virtualDeviceService.get(
      invitation.virtualDeviceId,
    );
    if (!virtualDevice) {
      throw new NotFoundException({
        code: errCodes.VIRTUAL_DEVICE_NOT_FOUND,
        message: `Virtual device ${invitation.virtualDeviceId} not found.`,
        details: [
          {
            field: "virtualDeviceId",
            message: `Virtual device ${invitation.virtualDeviceId} not found.`,
          },
        ],
      });
    }
    const deviceLogContext: Omit<
      CreateDeviceLogVdInvitationDto,
      "userId" | "source"
    > = {
      userIds: [virtualDevice.uid],
      virtualDeviceIds: [virtualDevice.id],
      gearIds: [virtualDevice.gearId],
      characterIds: [virtualDevice.characterId],
      chatTopicIds: [virtualDevice.chatTopicId],
      payload: {
        virtualDeviceId: virtualDevice.id,
        invitationId,
        type: VdInvitationType.CANCEL,
      },
    };
    setDeviceLogContext(res, deviceLogContext);
    res.json({});
  }

  /**
   * accept invitation request
   */
  @ApiOperation({ operationId: "acceptInvitation" })
  @ApiOkResponse({
    description: "The invitation request approved.",
    type: Invitation,
  })
  @Post(":invitationId/@accept")
  @HttpCode(HttpStatus.OK)
  @LogRecord({
    type: DeviceLogType.VD_INVITATION,
  })
  async acceptInvitationRequest(
    @Param("invitationId") invitationId: string,
    @Body() operationDto: AcceptInvitationDto,
    @Res() res: Response,
  ) {
    const invitation = await this.invitationService.get(invitationId);

    if (!invitation) {
      throw new NotFoundException({
        code: errCodes.INVITATION_NOT_FOUND,
        message: `Invitation ${invitationId} not found.`,
        details: [
          {
            field: "invitationId",
            message: `Invitation ${invitationId} not found.`,
          },
        ],
      });
    }

    if (operationDto.code !== invitation.code) {
      throw new BadRequestException({
        code: errCodes.INVITATION_CODE_NOT_MATCH,
        message: `Invitation ${invitationId} code not match`,
        details: [
          {
            field: "invitationId",
            message: `Invitation ${invitationId} code not match`,
          },
        ],
      });
    }

    // 超时
    if (invitation.expireAt < new Date()) {
      throw new BadRequestException({
        code: errCodes.INVITATION_EXPIRED,
        message: `Invitation ${invitationId} expired`,
        details: [
          {
            field: "invitationId",
            message: `Invitation ${invitationId} expired`,
          },
        ],
      });
    }

    const accept = await this.invitationService.accept(invitationId);

    // 校验一下 virtual device 是否存在
    const virtualDevice = await this.virtualDeviceService.get(
      invitation.virtualDeviceId,
    );
    if (!virtualDevice) {
      throw new NotFoundException({
        code: errCodes.VIRTUAL_DEVICE_NOT_FOUND,
        message: `Virtual device ${invitation.virtualDeviceId} not found.`,
        details: [
          {
            field: "virtualDeviceId",
            message: `Virtual device ${invitation.virtualDeviceId} not found.`,
          },
        ],
      });
    }

    // virtual device 中加入 family member
    const familyMember = await this.virtualDeviceService.addFamilyMember(
      invitation.virtualDeviceId,
      {
        phone: operationDto.phone,
        email: operationDto.email,
        relationship: operationDto.relationship,
        uid: operationDto.uid,
      },
    );

    const deviceLogContext: Omit<
      CreateDeviceLogVdInvitationDto,
      "userId" | "source"
    > = {
      userIds: [virtualDevice.uid, operationDto.uid],
      virtualDeviceIds: [virtualDevice.id],
      gearIds: [virtualDevice.gearId],
      characterIds: [virtualDevice.characterId],
      chatTopicIds: [virtualDevice.chatTopicId],
      payload: {
        virtualDeviceId: virtualDevice.id,
        invitationId: accept.id,
        type: VdInvitationType.ACCEPT,
        familyMemberId: familyMember.id,
      },
    };
    setDeviceLogContext(res, deviceLogContext);
    res.set("family-member-id", familyMember.id).json(accept);

    return accept;
  }

  /**
   * reject invitation
   */
  @ApiOperation({ operationId: "rejectInvitation" })
  @ApiOkResponse({
    description: "The invitation rejected.",
    type: Invitation,
  })
  @Post(":invitationId/@reject")
  @HttpCode(HttpStatus.OK)
  @LogRecord({
    type: DeviceLogType.VD_INVITATION,
  })
  async rejectInvitationRequest(
    @Param("invitationId") invitationId: string,
    @Body() operationDto: RejectInvitationDto,
    @Res() res: Response,
  ) {
    const invitation = await this.invitationService.get(invitationId);

    if (!invitation) {
      throw new NotFoundException({
        code: errCodes.INVITATION_NOT_FOUND,
        message: `Invitation ${invitationId} not found.`,
        details: [
          {
            field: "invitationId",
            message: `Invitation ${invitationId} not found.`,
          },
        ],
      });
    }

    if (operationDto.code !== invitation.code) {
      throw new BadRequestException({
        code: errCodes.INVITATION_CODE_NOT_MATCH,
        message: `Invitation ${invitationId} code not match`,
        details: [
          {
            field: "invitationId",
            message: `Invitation ${invitationId} code not match`,
          },
        ],
      });
    }

    // 校验一下 virtual device 是否存在
    const virtualDevice = await this.virtualDeviceService.get(
      invitation.virtualDeviceId,
    );
    if (!virtualDevice) {
      throw new NotFoundException({
        code: errCodes.VIRTUAL_DEVICE_NOT_FOUND,
        message: `Virtual device ${invitation.virtualDeviceId} not found.`,
        details: [
          {
            field: "virtualDeviceId",
            message: `Virtual device ${invitation.virtualDeviceId} not found.`,
          },
        ],
      });
    }

    const reject = await this.invitationService.reject(invitationId);

    const deviceLogContext: Omit<
      CreateDeviceLogVdInvitationDto,
      "userId" | "source"
    > = {
      userIds: [virtualDevice.uid],
      virtualDeviceIds: [virtualDevice.id],
      gearIds: [virtualDevice.gearId],
      characterIds: [virtualDevice.characterId],
      chatTopicIds: [virtualDevice.chatTopicId],
      payload: {
        virtualDeviceId: virtualDevice.id,
        invitationId,
        type: VdInvitationType.REJECT,
      },
    };
    setDeviceLogContext(res, deviceLogContext);
    res.json(reject);

    return reject;
  }
}
