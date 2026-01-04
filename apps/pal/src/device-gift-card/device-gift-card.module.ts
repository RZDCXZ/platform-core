import { Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";

import { CampaignModule } from "src/campaign";
import { PlanModule } from "src/plan";
import { UserModule } from "src/user";

import { DeviceGiftCardController } from "./device-gift-card.controller";
import { DeviceGiftCardService } from "./device-gift-card.service";
import {
  DeviceGiftCard,
  DeviceGiftCardSchema,
} from "./entities/device-gift-card.entity";

@Module({
  imports: [
    MongooseModule.forFeature([
      {
        name: DeviceGiftCard.name,
        schema: DeviceGiftCardSchema,
      },
    ]),
    CampaignModule,
    PlanModule,
    UserModule,
  ],
  controllers: [DeviceGiftCardController],
  providers: [DeviceGiftCardService],
  exports: [DeviceGiftCardService],
})
export class DeviceGiftCardModule {}
