import { BullModule } from "@nestjs/bull";
import { Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";

import { CRON_RENEW_SUBSCRIPTION } from "src/config/constants";
import { PlanModule } from "src/plan";
import { UserModule } from "src/user";

import {
  Subscription,
  SubscriptionSchema,
} from "./entities/subscription.entity";
import { PendingRenewSubscriptionProcessor } from "./pending-renew-subscription.processor";
import { SubscriptionController } from "./subscription.controller";
import { SubscriptionScheduleService } from "./subscription.schedule.service";
import { SubscriptionService } from "./subscription.service";

@Module({
  imports: [
    MongooseModule.forFeature([
      {
        name: Subscription.name,
        schema: SubscriptionSchema,
      },
    ]),
    BullModule.registerQueue({
      name: CRON_RENEW_SUBSCRIPTION,
    }),
    PlanModule,
    UserModule,
  ],
  controllers: [SubscriptionController],
  providers: [
    SubscriptionService,
    PendingRenewSubscriptionProcessor,
    SubscriptionScheduleService,
  ],
  exports: [SubscriptionService],
})
export class SubscriptionModule {}
