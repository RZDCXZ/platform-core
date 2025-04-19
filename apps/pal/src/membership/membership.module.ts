import { Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";

import { DeviceGiftCardModule } from "src/device-gift-card";
import { DeviceLogModule } from "src/device-log";
import { OrderModule } from "src/order";
import { PaymentModule } from "src/payment";
import { PlanModule } from "src/plan";
import { SubscriptionModule } from "src/subscription";
import { UserModule } from "src/user";
import { VirtualDeviceModule } from "src/virtual-device";

import { Membership, MembershipSchema } from "./entities/membership.entity";
import { MembershipController } from "./membership.controller";
import { MembershipService } from "./membership.service";

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Membership.name, schema: MembershipSchema },
    ]),
    VirtualDeviceModule,
    OrderModule,
    PlanModule,
    SubscriptionModule,
    DeviceGiftCardModule,
    PaymentModule,
    UserModule,
    DeviceLogModule,
  ],
  controllers: [MembershipController],
  providers: [MembershipService],
  exports: [MembershipService],
})
export class MembershipModule {}
