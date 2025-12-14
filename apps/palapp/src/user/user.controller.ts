import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  Query,
  Request,
  Res,
  UseGuards,
} from "@nestjs/common";
import {
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from "@nestjs/swagger";
import { seconds, Throttle } from "@nestjs/throttler";
import { RequestWithPassport } from "@repo/shared-module/auth/dto/passport-request.dto";
import { Response } from "express";

import { UserThrottlerGuard } from "src/common/user-throttler.guard";

import { PalAppListPaymentQuery } from "./dto/list-payment.dto";
import { PalAppListPointBalanceChangeQuery } from "./dto/list-point-balance-change.dto";
import { ListPalAppUserCheckInRecordQuery } from "./dto/list-user-check-in-record.dto";
import { UpdateDgcByRedeem } from "./dto/update-dgc-by-redeem.dto";
import { UpdateGicByRedeem } from "./dto/update-gic-by-redeem.dto";
import { PalAppMembership } from "./entities/membership.entity";
import { PalAppOnlyToken } from "./entities/only-token.entity";
import { PalAppPayment } from "./entities/payment.entity";
import { PalAppPointBalanceChange } from "./entities/point-balance-change.entity";
import { PalAppRedeemByCodeResult } from "./entities/redeem-by-code.entity";
import { PalAppUserCheckInRecord } from "./entities/user-check-in-record.entity";
import { UserProfile } from "./entities/user-profile.entity";
import { UserService } from "./user.service";

@ApiBearerAuth()
@ApiTags("user")
@Controller()
export class UserController {
  constructor(private userService: UserService) {}

  /**
   * 获取当前用户的信息
   *
   * @param req
   * @returns user
   */
  @ApiOperation({ operationId: "getMyMembership" })
  @ApiOkResponse({
    description: "User membership of current logged-in user",
    type: PalAppMembership,
  })
  @Get("membership")
  @HttpCode(200)
  async membership(
    @Request() req: RequestWithPassport,
  ): Promise<PalAppMembership> {
    return this.userService.getUserMembership(req.user.subject);
  }

  /**
   * 获取用户的信息
   *
   * @param req
   * @returns user
   */
  @ApiOperation({ operationId: "getUserProfile" })
  @ApiOkResponse({
    description: "User profile with expect user id",
    type: UserProfile,
  })
  @Get("user-profiles/:userId")
  @HttpCode(200)
  async profile(@Param("userId") userId: string): Promise<UserProfile> {
    return this.userService.getUserProfile(userId);
  }

  /**
   * 返回一个 token
   *
   * 用于用户的消息推送
   *
   * @param req
   * @returns PalAppOnlyToken
   */
  @ApiOperation({ operationId: "restrictToken" })
  @ApiCreatedResponse({
    description: "The restricted token.",
    type: PalAppOnlyToken,
  })
  @Post("sign-push-token")
  @HttpCode(200)
  async restictToken(
    @Request() req: RequestWithPassport,
  ): Promise<PalAppOnlyToken> {
    return this.userService.restrictToken(req.user.subject);
  }

  /**
   * List payments
   */
  @ApiOperation({ operationId: "listMembershipChanges" })
  @ApiOkResponse({
    description: "A paged array of membership changes.",
    type: [PalAppPayment],
  })
  @Get("membership-changes")
  async listMembershipChanges(
    @Request() req: RequestWithPassport,
    @Query() query: PalAppListPaymentQuery,
    @Res() res: Response,
  ) {
    const { count, list } = await this.userService.listPayments(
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
   * Find payment by id
   */
  @ApiOperation({ operationId: "getMembershipChange" })
  @ApiOkResponse({
    description: "The membership change with expected id.",
    type: PalAppPayment,
  })
  @Get("membership-changes/:paymentId")
  async getPayment(
    @Request() req: RequestWithPassport,
    @Param("paymentId") paymentId: string,
  ) {
    const payment = await this.userService.getPayment(paymentId);
    return this.userService.canViewPayment(req.user.subject, payment);
  }

  /**
   * Redeem device gift card
   */
  @UseGuards(UserThrottlerGuard)
  @Throttle({
    default: {
      ttl: seconds(60),
      limit: 2,
    },
  })
  @ApiOperation({ operationId: "redeemByCode" })
  @ApiOkResponse({
    description: "The code has been redeemed successfully",
    type: PalAppRedeemByCodeResult,
  })
  @HttpCode(HttpStatus.OK)
  @Post("memberships/@redeemByCode")
  async redeemByCode(
    @Request() req: RequestWithPassport,
    @Body() body: UpdateDgcByRedeem,
  ): Promise<PalAppRedeemByCodeResult> {
    return await this.userService.redeemByCode(req.user.subject, body);
  }

  /**
   * Redeem general gift card
   */
  @UseGuards(UserThrottlerGuard)
  @Throttle({
    default: {
      ttl: seconds(60),
      limit: 2,
    },
  })
  @ApiOperation({ operationId: "redeemByGicCode" })
  @ApiOkResponse({
    description: "The gift card has been redeemed successfully",
    type: PalAppRedeemByCodeResult,
  })
  @HttpCode(HttpStatus.OK)
  @Post("memberships/@redeemByGicCode")
  async redeemByGicCode(
    @Request() req: RequestWithPassport,
    @Body() body: UpdateGicByRedeem,
  ): Promise<PalAppRedeemByCodeResult> {
    return await this.userService.redeemByGicCode(req.user.subject, body);
  }

  /**
   * appCheckIn
   */
  @ApiOperation({ operationId: "appCheckIn" })
  @ApiCreatedResponse({
    description: "app has checked in successfully",
    type: PalAppUserCheckInRecord,
  })
  @Post("app-check-in")
  appCheckIn(@Request() req: RequestWithPassport) {
    return this.userService.appCheckIn(req.user.subject);
  }

  /**
   * List userCheckInRecords
   */
  @ApiOperation({ operationId: "listUserCheckInRecords" })
  @ApiOkResponse({
    description: "A paged array of userCheckInRecords.",
    type: [PalAppUserCheckInRecord],
  })
  @Get("user-check-in-records")
  async listUserCheckInRecords(
    @Request() req: RequestWithPassport,
    @Query() query: ListPalAppUserCheckInRecordQuery,
    @Res() res: Response,
  ) {
    const { count, list } = await this.userService.listUserCheckInRecords(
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
   * List pointBalanceChanges
   */
  @ApiOperation({ operationId: "listPointBalanceChanges" })
  @ApiOkResponse({
    description: "A paged array of pointBalanceChanges.",
    type: [PalAppPointBalanceChange],
  })
  @Get("point-balance-changes")
  async listPointBalanceChanges(
    @Request() req: RequestWithPassport,
    @Query() query: PalAppListPointBalanceChangeQuery,
    @Res() res: Response,
  ) {
    const { count, list } = await this.userService.listPointBalanceChanges(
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
}
