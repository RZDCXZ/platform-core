import { Gear, getProjectGear } from "@haivivi/aiot-sdk-ts-fetch";
import {
  getMembershipByUser,
  membershipSubtractPoint,
} from "@haivivi/pal-sdk-ts-fetch";
import {
  Body,
  Controller,
  ForbiddenException,
  HttpCode,
  NotFoundException,
  Post,
  Request,
} from "@nestjs/common";
import {
  ApiBearerAuth,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from "@nestjs/swagger";
import { RequestWithPassport } from "@repo/shared-module/auth/dto/passport-request.dto";

import { errCodes } from "src/common";
import { settings } from "src/config";

import { ConsumePointDto } from "./dto/consume-point.dto";

@ApiTags("points")
@ApiBearerAuth()
@Controller("points")
export class PointsController {
  /**
   * 消耗积分
   *
   * @param req - 请求对象
   * @param dto - 消耗积分参数
   * @returns 更新后的 membership
   */
  @ApiOperation({
    operationId: "consumePoint",
    description: "Consume points",
  })
  @ApiOkResponse({
    description: "Points have been consumed",
  })
  @HttpCode(200)
  @Post("@consume")
  async consume(
    @Request() req: RequestWithPassport,
    @Body() dto: ConsumePointDto,
  ) {
    const { uname: gearId } = req.user;

    // 1. 通过 gearId 获取 gear，并使用 gear.bindTo 作为 uid
    let gear: Gear;
    try {
      const gearRes = await getProjectGear({
        path: {
          projectSearchCriteria: `key:${settings.aiot.project.key}`,
          gearSearchCriteria: gearId,
        },
      });
      gear = gearRes.data as Gear;
    } catch (error: any) {
      if (error?.status === 404) {
        throw new NotFoundException({
          code: errCodes.GEAR_NOT_FOUND,
          message: `Gear not found for gearId ${gearId}`,
          details: [
            {
              field: "gearId",
              message: `Gear not found for gearId ${gearId}`,
            },
          ],
        });
      }
      throw error;
    }

    const uid = gear.bindTo;
    if (!uid) {
      throw new ForbiddenException({
        code: errCodes.VIRTUAL_DEVICE_NOT_BIND,
        message: "Cannot consume points: no virtual device is bound.",
        details: [
          {
            field: "gearId",
            message: "No virtual device is bound to consume points.",
          },
        ],
      });
    }

    // 2. 通过 uid 获取 membership
    const membershipRes = await getMembershipByUser({
      body: { uid },
    });
    const membership = membershipRes.data;

    // 3. 调用 subtractPoint 扣减积分
    const result = await membershipSubtractPoint({
      path: { membershipId: membership.id },
      body: {
        type: dto.type,
        amount: dto.amount,
        description: dto.description || "游戏消费",
      },
    });

    return result.data;
  }
}
