import { forwardRef, Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";

import { GeneralCampaignModule } from "src/general-campaign";
import { GicGenRecordModule } from "src/gic-gen-record";
import { PlanModule } from "src/plan";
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
    PlanModule,
    UserModule,
    forwardRef(() => GicGenRecordModule),
  ],
  controllers: [GiftCardController],
  providers: [GiftCardService],
  exports: [GiftCardService],
})
export class GiftCardModule {}
