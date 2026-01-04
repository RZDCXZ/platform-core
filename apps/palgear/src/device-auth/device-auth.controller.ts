import {
  Gear,
  getProject,
  getProjectGear,
  resetSession,
  verifyData,
  VerifySignatureRes,
} from "@haivivi/aiot-sdk-ts-fetch";
import {
  deleteSession,
  getUser,
  refreshSession,
  SessionWithToken,
} from "@haivivi/auth-sdk-ts-fetch";
import {
  bindDevice,
  getVirtualDevice,
  getVirtualDeviceByGearId,
  unbindDevice,
  VirtualDevice,
} from "@haivivi/pal-sdk-ts-fetch";
import {
  BadRequestException,
  Body,
  Controller,
  ForbiddenException,
  Get,
  HttpCode,
  NotFoundException,
  Post,
  Query,
  Req,
  Request,
  UnauthorizedException,
} from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import {
  ApiBearerAuth,
  ApiBody,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiOperation,
  ApiQuery,
  ApiTags,
} from "@nestjs/swagger";
import { RequestWithPassport } from "@repo/shared-module/auth/dto/passport-request.dto";
import { Public } from "@repo/shared-module/common/metadata";
import { plainToInstance } from "class-transformer";
import { validate } from "class-validator";
import dayjs from "dayjs";
import { get } from "lodash";
import getRawBody from "raw-body";

import { errCodes } from "src/common";
import { settings } from "src/config";
import { GeoipService } from "src/geoip";

import { BindDeviceDto } from "./dto/bind-device.dto";
import { ProjectSettings } from "./dto/project-settings.entity";
import { RefreshTokenDto } from "./dto/refresh-token.dto";
import { RefreshReqDto, RefreshTokenResult } from "./dto/refresh.dto";
import { SetupDeviceDto } from "./dto/setup-device.dto";
import { DeviceAuth } from "./entities/device-auth.entity";
import { InfoResult } from "./entities/info-result";
import { PingResult } from "./entities/ping-result";

@ApiTags("device-auth")
@Controller("")
export class DeviceAuthController {
  constructor(
    private readonly jwtService: JwtService,
    private readonly geoipService: GeoipService,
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
  async setup(
    @Request() req: RequestWithPassport,
    @Body() setupDto: SetupDeviceDto,
  ): Promise<DeviceAuth> {
    const { vid, eid } = setupDto;

    // 获取虚拟设备信息
    let virtualDevice;
    try {
      const virtualDeviceRes = await getVirtualDevice({
        path: { searchCriteria: vid },
      });
      virtualDevice = virtualDeviceRes.data;
    } catch (error: any) {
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

    try {
      await getVirtualDeviceByGearId({
        path: { gearId: session.client },
      });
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
  ping(
    @Req() req: Request,
    @Query("timestamp") timestamp?: number,
  ): PingResult {
    const clientIp = get(req, "headers.x-client-ip", "") as string;
    const utc_offset_sec = this.geoipService.getTimezoneOffset(clientIp);

    return {
      recv_at: Date.now(),
      send_at: Date.now(),
      utc_offset_sec,
      ...(timestamp >= 0 && { timestamp }),
    };
  }

  @ApiOperation({ operationId: "getSettings" })
  @ApiOkResponse({
    description: "project settings.",
    type: ProjectSettings,
  })
  @Public()
  @Get("/settings")
  async settings() {
    const projectRes = await getProject({
      path: {
        projectSearchCriteria: `key:${settings.aiot.project.key}`,
      },
    });
    let mqttConfig = {};
    try {
      mqttConfig = JSON.parse(projectRes?.data?.data).mqtt;
    } catch (error) {
      // ignore
    }
    return {
      data: JSON.stringify({
        mqtt: mqttConfig,
      }),
    };
  }

  /**
   * 获取当前绑定用户的基本信息
   */
  @ApiBearerAuth()
  @ApiOperation({ operationId: "getInfo" })
  @ApiOkResponse({
    description: "The basic info of current bound user.",
    type: InfoResult,
  })
  @Get("/info")
  async info(@Request() req: RequestWithPassport): Promise<InfoResult> {
    const { uname: gearId } = req.user;

    let virtualDevice: VirtualDevice;
    try {
      const virtualDeviceRes = await getVirtualDeviceByGearId({
        path: { gearId },
      });
      virtualDevice = virtualDeviceRes.data;
    } catch (error: any) {
      if (error?.status === 404) {
        throw new ForbiddenException({
          code: errCodes.VIRTUAL_DEVICE_NOT_BIND,
          message: "Cannot get info: no virtual device is bound.",
          details: [
            {
              field: "gearId",
              message: "No virtual device is bound to get info.",
            },
          ],
        });
      }
      throw error;
    }

    const childName = virtualDevice.child?.name?.trim();
    const vdName = virtualDevice.name?.trim();
    let nickname = "BubblePal";
    if (childName) {
      nickname = vdName
        ? `${childName}'s ${vdName}`
        : `${childName}'s BubblePal`;
    } else if (vdName) {
      nickname = vdName;
    }

    try {
      const userRes = await getUser({
        path: { userId: virtualDevice.uid },
      });
      const user = userRes.data;
      return {
        nickname,
        avatar: user.avatar || "",
        username: user.username || "",
      };
    } catch (error: any) {
      if (error?.status === 404) {
        throw new NotFoundException({
          code: errCodes.USER_NOT_FOUND,
          message: `User ${virtualDevice.uid} not found`,
          details: [
            {
              field: "uid",
              message: `User ${virtualDevice.uid} not found`,
            },
          ],
        });
      }
      throw error;
    }
  }

  @ApiOperation({ operationId: "refreshToken" })
  @ApiBody({ type: RefreshReqDto })
  @ApiCreatedResponse({
    description: "refresh token.",
    type: RefreshTokenResult,
  })
  @Public()
  @Post("@refresh")
  @HttpCode(200)
  async refresh(@Req() req: Request) {
    const rawBody = await getRawBody(req as any, {
      length: req.headers["content-length"],
      limit: "1mb",
      encoding: true,
    });
    const reqBody = JSON.parse(rawBody);

    // 手动验证body是否符合RefreshReqDto的约束
    const dtoInstance = plainToInstance(RefreshReqDto, reqBody);
    const errors = await validate(dtoInstance);
    if (errors.length) {
      throw new BadRequestException(errors);
    }

    const { sn, reqMilliSec } = reqBody as RefreshReqDto;

    // 验证时间戳
    const time = dayjs(Number(reqMilliSec));
    const now = dayjs();
    if (
      !(
        time.isAfter(now.subtract(5, "minute")) &&
        time.isBefore(now.add(5, "minute"))
      )
    ) {
      throw new ForbiddenException({
        code: errCodes.REQUEST_EXPIRED,
        message: "Request expired",
        detail: [
          {
            field: "timestamp",
            message: "Request expired",
          },
        ],
      });
    }

    const signature = req.headers["x-body-signature"];
    if (!signature) {
      throw new UnauthorizedException({
        code: errCodes.INVALID_SIGNATURE,
        message: "Invalid signature",
      });
    }

    const projectKey = settings.aiot.project.key;
    // 验证签名
    const verify = await verifyData({
      path: {
        projectSearchCriteria: `key:${projectKey}`,
        gearSearchCriteria: `sn:${sn}`,
      },
      body: {
        data: rawBody,
        signature,
      },
    });
    const { eid, isValid } = verify.data as VerifySignatureRes;
    if (!isValid) {
      throw new UnauthorizedException({
        code: errCodes.INVALID_SIGNATURE,
        message: "Invalid signature",
      });
    }
    //刷新session
    let session: SessionWithToken;
    try {
      const sessionRes = await refreshSession({
        body: {
          key: eid,
        },
      });
      session = sessionRes.data;
    } catch (error: any) {
      if (error.status && error.status === 404) {
        await resetSession({
          path: {
            projectSearchCriteria: `key:${settings.aiot.project.key}`,
            gearSearchCriteria: `sn:${sn}`,
          },
        });
        const sessionRes = await refreshSession({
          body: {
            key: eid,
          },
        });
        session = sessionRes.data;
      } else {
        throw error;
      }
    }
    return {
      token: session.token,
      expiryUnixSec: dayjs(session.tokenExpireAt).unix(),
      gearId: session.user.username,
    };
  }
  /**
   * 绑定设备
   *
   * @param bindDto - 绑定设备需要的参数
   */
  @ApiOperation({ operationId: "bind" })
  @Post("@bind")
  @HttpCode(204)
  async bindDevice(
    @Request() req: RequestWithPassport,
    @Body() bindDto: BindDeviceDto,
  ) {
    const { uname: gearId } = req.user;
    const { uat, vid } = bindDto;
    let uid: string | undefined;
    let virtualDevice: VirtualDevice | undefined;
    //1. 验证uat是否有效
    try {
      const verify = await this.jwtService.verify(uat);
      uid = verify.sub;
    } catch (error) {
      throw new UnauthorizedException({
        code: errCodes.UNAUTHORIZED,
        message: `uat ${uat} is invalid`,
        detail: [
          {
            field: "uat",
            message: `uat ${uat} is invalid`,
          },
        ],
      });
    }
    //2. 验证虚拟设备是否存在
    try {
      const virtualDeviceRes = await getVirtualDevice({
        path: { searchCriteria: vid },
      });
      virtualDevice = virtualDeviceRes.data;
    } catch (error) {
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

    //3. 验证用户和虚拟设备是否匹配
    if (uid !== virtualDevice.uid) {
      throw new UnauthorizedException({
        code: errCodes.USER_NOT_MATCH,
        message: `User token not match virtual device ${vid}`,
        details: [
          {
            field: "vid",
            message: `User token not match virtual device ${vid}`,
          },
        ],
      });
    }
    //4. 验证设备是否存在
    try {
      const gearRes = await getProjectGear({
        path: {
          projectSearchCriteria: `key:${settings.aiot.project.key}`,
          gearSearchCriteria: gearId,
        },
      });
      const { eid } = gearRes.data as Gear;
      await bindDevice({
        path: { virtualDeviceId: vid },
        body: { eid },
      });
    } catch (error) {
      throw new NotFoundException({
        code: errCodes.GEAR_NOT_FOUND,
        message: `Gear eid for  ${gearId} not found`,
        detail: [
          {
            field: "eid",
            message: `Gear eid for ${gearId} not found`,
          },
        ],
      });
    }
  }
  /**
   * 解绑设备
   *
   */
  @ApiOperation({ operationId: "unbind" })
  @Post("@unbind")
  @HttpCode(204)
  async unBindDevice(@Request() req: RequestWithPassport) {
    const { uname: gearId } = req.user;
    let virtualDevice: VirtualDevice | undefined;

    //1. 验证虚拟设备是否存在
    try {
      const virtualDeviceRes = await getVirtualDeviceByGearId({
        path: { gearId },
      });
      virtualDevice = virtualDeviceRes.data;
    } catch (error) {
      throw new NotFoundException({
        code: errCodes.VIRTUAL_DEVICE_NOT_FOUND,
        message: `Virtual device not found by gearId ${gearId}`,
      });
    }

    //2. 设备解绑
    await unbindDevice({
      path: { virtualDeviceId: virtualDevice.id },
    });
  }
}
