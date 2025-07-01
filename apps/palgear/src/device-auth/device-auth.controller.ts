import { deleteSession, refreshSession } from "@haivivi/auth-sdk-ts-fetch";
import {
  bindDevice,
  getVirtualDevice,
  getVirtualDeviceByGearId,
} from "@haivivi/pal-sdk-ts-fetch";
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
  UnauthorizedException,
} from "@nestjs/common";
import {
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiOperation,
  ApiQuery,
  ApiTags,
} from "@nestjs/swagger";

import { Public, RequestWithPassport } from "src/auth";
import { errCodes } from "src/common";

import { DeviceAuthService } from "./device-auth.service";
import { RefreshTokenDto } from "./dto/refresh-token.dto";
import { SetupDeviceDto } from "./dto/setup-device.dto";
import { DeviceAuth } from "./entities/device-auth.entity";
import { PingResult } from "./entities/ping-result";

@ApiTags("device-auth")
@Controller("device-auth")
export class DeviceAuthController {
  constructor(private deviceAuthService: DeviceAuthService) {}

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
  async setup(
    @Request() req: RequestWithPassport,
    @Body() setupDto: SetupDeviceDto,
  ): Promise<DeviceAuth> {
    const { vid, eid } = setupDto;

    // 获取虚拟设备信息
    let virtualDevice;
    try {
      const virtualDeviceRes = await getVirtualDevice({
        path: { virtualDeviceId: vid },
      });
      virtualDevice = virtualDeviceRes.data;
    } catch (error: any) {
      if (error.status === 404) {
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
      throw error;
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

    const bindRes = await bindDevice({
      path: { virtualDeviceId: vid },
      body: { eid },
    });

    return bindRes.data;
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
    let vd;
    try {
      const vdRes = await getVirtualDeviceByGearId({
        path: { gearId: session.client },
      });
      vd = vdRes.data;
    } catch (error: any) {
      if (error.status === 404) {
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
      throw error;
    }

    // 校验虚拟设备所属用户是否与 token 中的用户一致
    if (vd.uid !== session.user.id) {
      await deleteSession({ path: { sessionId: session.id } });
      throw new ForbiddenException({
        code: errCodes.VIRTUAL_DEVICE_NOT_MATCH_USER,
        message:
          "Cannot refresh token: virtual device does not belong to the user.",
        details: [
          {
            field: "key",
            message:
              "The virtual device is not associated with the current user.",
          },
        ],
      });
    }

    return {
      keyId: session.client,
      key: session.key,
      token: session.token,
      expiryUnixSec: Math.floor(
        new Date(session.tokenExpireAt).getTime() / 1000,
      ),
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
