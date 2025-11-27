import { Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";

import { GeneralCampaignModule } from "src/general-campaign";
import { UserModule } from "src/user";

import { GiftCard, GiftCardSchema } from "./entities/gift-card.entity";
import { GiftCardController } from "./gift-card.controller";
import { GiftCardService } from "./gift-card.service";

@Module({
  imports: [
    MongooseModule.forFeature([
      {
        name: GiftCard.name,
        schema: GiftCardSchema,
      },
    ]),
    GeneralCampaignModule,
    UserModule,
  ],
  controllers: [GiftCardController],
  providers: [GiftCardService],
  exports: [GiftCardService],
})
export class GiftCardModule {}
