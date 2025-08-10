import { Controller, Get, Param, Query, Request, Res } from "@nestjs/common";
import {
  ApiBearerAuth,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from "@nestjs/swagger";
import { Response } from "express";

import { RequestWithPassport } from "@repo/shared-module/auth/dto/passport-request.dto";

import { PalAppListSubscriptionQuery } from "./dto/list-subscription.dto";
import { PalAppSubscription } from "./entities/subscription.entity";
import { SubscriptionService } from "./subscription.service";

@ApiTags("subscriptions")
@ApiBearerAuth()
@Controller("subscriptions")
export class SubscriptionController {
  constructor(private readonly subscriptionService: SubscriptionService) {}
  /**
   * List Subscriptions
   */
  @ApiOperation({ operationId: "listSubscriptions" })
  @ApiOkResponse({
    description: "A paged array of subscription.",
    type: [PalAppSubscription],
  })
  @Get()
  async list(
    @Request() req: RequestWithPassport,
    @Query() query: PalAppListSubscriptionQuery,
    @Res() res: Response,
  ) {
    const { count, list } = await this.subscriptionService.list(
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
   * Find Subscription by id
   */
  @ApiOperation({ operationId: "getSubscription" })
  @ApiOkResponse({
    description: "The subscription with expected id.",
    type: PalAppSubscription,
  })
  @Get(":subscriptionId")
  async get(
    @Request() req: RequestWithPassport,
    @Param("subscriptionId") subscriptionId: string,
  ) {
    const subscription = await this.subscriptionService.get(subscriptionId);
    return this.subscriptionService.canView(req.user.subject, subscription);
  }
}
