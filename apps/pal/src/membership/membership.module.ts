import { forwardRef, Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";

import { DeviceGiftCardModule } from "src/device-gift-card";
import { DeviceLogModule } from "src/device-log";
import { GearCheckInRecordModule } from "src/gear-check-in-record/gear-check-in-record.module";
import { GiftCardModule } from "src/gift-card";
import { OrderModule } from "src/order";
import { PaymentModule } from "src/payment";
import { PlanModule } from "src/plan";
import { SubscriptionModule } from "src/subscription";
import { UserModule } from "src/user";
import { UserCheckInRecordModule } from "src/user-check-in-record/user-check-in-record.module";
import { VirtualDeviceModule } from "src/virtual-device";

import { Membership, MembershipSchema } from "./entities/membership.entity";
import { MembershipController } from "./membership.controller";
import { MembershipService } from "./membership.service";

@Module({
  imports: [
    MongooseModule.forFeature([
      {
        name: Membership.name,
        schema: MembershipSchema,
      },
    ]),
    VirtualDeviceModule,
    OrderModule,
    PlanModule,
    SubscriptionModule,
    DeviceGiftCardModule,
    GiftCardModule,
    PaymentModule,
    UserModule,
    DeviceLogModule,
    forwardRef(() => GearCheckInRecordModule),
    forwardRef(() => UserCheckInRecordModule),
  ],
  controllers: [MembershipController],
  providers: [MembershipService],
  exports: [MembershipService],
})
export class MembershipModule {}
