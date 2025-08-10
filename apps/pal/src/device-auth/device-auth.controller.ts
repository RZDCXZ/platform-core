import { deleteSession, refreshSession } from "@haivivi/auth-sdk-ts-fetch";
import {
  Body,
  Controller,
  ForbiddenException,
  Get,
  HttpCode,
  NotFoundException,
  Post,
  Query,
  Request,
  Res,
  UnauthorizedException,
  UseInterceptors,
} from "@nestjs/common";
import {
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiOperation,
  ApiQuery,
  ApiTags,
} from "@nestjs/swagger";
import dayjs from "@repo/ts-utils/dayjs";
import { Response } from "express";

import { RequestWithPassport } from "@repo/shared-module/auth/dto/passport-request.dto";

import { errCodes } from "src/common";
import {
  DeviceLogService,
  DeviceLogSource,
  DeviceLogType,
} from "src/device-log";
import { DeviceLogInterceptor } from "src/device-log/device-log.interceptor";
import { CreateDeviceLogVdBindingChangedDto } from "src/device-log/dto/create-device-log-vd-binding-changed.dto";
import { LogRecord, setDeviceLogContext } from "src/lib/log";
import { VirtualDeviceService } from "src/virtual-device";

import { Public } from "@repo/shared-module/common/metadata";
import { DeviceAuthService } from "./device-auth.service";
import { RefreshTokenDto } from "./dto/refresh-token.dto";
import { SetupDeviceDto } from "./dto/setup-device.dto";
import { DeviceAuth } from "./entities/device-auth.entity";
import { PingResult } from "./entities/ping-result";
@ApiTags("device-auth")
@Controller("device-auth")
@UseInterceptors(DeviceLogInterceptor)
export class DeviceAuthController {
  constructor(
    private deviceAuthService: DeviceAuthService,
    private virtualDeviceService: VirtualDeviceService,
    private deviceLogService: DeviceLogService,
  ) {}

  /**
   * 认证和配置设备
   *
   * @param setupDto - 设备认证信息
   * @returns
   */
  @ApiBearerAuth()
  @ApiOperation({ operationId: "setupDeviceAuth" })
  @ApiCreatedResponse({
    description: "认证结果",
    type: DeviceAuth,
  })
  @Post("setup")
  @HttpCode(200)
  @LogRecord({
    type: DeviceLogType.VD_BINDING_CHANGED,
  })
  async setup(
    @Request() req: RequestWithPassport,
    @Body() setupDto: SetupDeviceDto,
    @Res() res: Response,
  ): Promise<DeviceAuth> {
    const { vid, eid } = setupDto;
    // 检查绑定
    const virtualDevice = await this.virtualDeviceService.get(vid);
    if (!virtualDevice) {
      throw new NotFoundException({
        code: errCodes.VIRTUAL_DEVICE_NOT_FOUND,
        message: `Virtual device ${vid} not found`,
        details: [
          {
            field: "vid",
            message: `Virtual device ${vid} not found`,
          },
        ],
      });
    }

    // VID 和 user 的关系
    const uid = req.user.subject;
    if (virtualDevice.uid !== uid) {
      throw new UnauthorizedException({
        code: errCodes.USER_NOT_MATCH,
        message: `User token not match virtual device ${setupDto.vid}`,
        details: [
          {
            field: "vid",
            message: `User token not match virtual device ${setupDto.vid}`,
          },
        ],
      });
    }

    const { signToken, unbind } = await this.virtualDeviceService.bindDevice(
      vid,
      eid,
    );

    // 创建解绑日志
    if (unbind) {
      const roles = req.user.roles;
      const source: DeviceLogSource = roles.includes("biz:user")
        ? DeviceLogSource.USER
        : DeviceLogSource.SYSTEM;
      await this.deviceLogService.create({
        type: DeviceLogType.VD_BINDING_CHANGED,
        source,
        userId: req.user.subject,
        userIds: [unbind.uid],
        virtualDeviceIds: [unbind.id],
        gearIds: [unbind.gearId],
        characterIds: unbind.characterId ? [unbind.characterId] : [],
        chatTopicIds: unbind.chatTopicId ? [unbind.chatTopicId] : [],
        payload: JSON.stringify({
          virtualDeviceId: unbind.id,
          prevGearId: signToken.keyId,
          afterGearId: null,
        }),
      });
    }

    const deviceLogContext: Omit<
      CreateDeviceLogVdBindingChangedDto,
      "userId" | "source"
    > = {
      userIds: [uid],
      virtualDeviceIds: [vid],
      gearIds: [virtualDevice.gearId, signToken.keyId],
      characterIds: [virtualDevice.characterId],
      chatTopicIds: [virtualDevice.chatTopicId],
      payload: {
        virtualDeviceId: vid,
        prevGearId: null,
        afterGearId: signToken.keyId,
      },
    };
    setDeviceLogContext(res, deviceLogContext);
    res.json(signToken);
    return signToken;
  }

  /**
   * 刷新 token
   *
   * @param refreshDto - 刷新 token 需要携带的参数
   * @returns
   */
  @ApiOperation({ operationId: "refreshDeviceToken" })
  @ApiCreatedResponse({
    description: "刷新认证的结果",
    type: DeviceAuth,
  })
  @Public()
  @Post("refresh-token")
  @HttpCode(200)
  async refreshToken(@Body() refreshDto: RefreshTokenDto): Promise<DeviceAuth> {
    const sessionRes = await refreshSession({
      body: {
        key: refreshDto.key,
      },
    });
    const session = sessionRes.data;

    // 校验设备是否绑定虚拟设备
    const vd = await this.virtualDeviceService.getByGearId(session.client);
    if (!vd) {
      await deleteSession({ path: { sessionId: session.id } });
      throw new ForbiddenException({
        code: errCodes.VIRTUAL_DEVICE_NOT_BIND,
        message: "Cannot refresh token: no virtual device is bound.",
        details: [
          {
            field: "key",
            message: "No virtual device is bound to refresh the token.",
          },
        ],
      });
    }

    return {
      keyId: session.client,
      key: session.key,
      token: session.token,
      expiryUnixSec: dayjs(session.tokenExpireAt).unix(),
    };
  }

  @ApiOperation({ operationId: "ping" })
  @ApiOkResponse({
    description: "A ntp service.",
    type: PingResult,
  })
  @ApiQuery({
    name: "timestamp",
    type: "number",
    required: false,
  })
  @Public()
  @Get("/ping")
  ping(@Query("timestamp") timestamp?: number): PingResult {
    return {
      recv_at: Date.now(),
      send_at: Date.now(),
      ...(timestamp >= 0 && { timestamp }),
    };
  }
}
