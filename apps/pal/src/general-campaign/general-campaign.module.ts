import { Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";

import { PlanModule } from "src/plan";

import {
  GeneralCampaign,
  GeneralCampaignSchema,
} from "./entities/general-campaign.entity";
import { GeneralCampaignController } from "./general-campaign.controller";
import { GeneralCampaignService } from "./general-campaign.service";

@Module({
  imports: [
    MongooseModule.forFeature([
      {
        name: GeneralCampaign.name,
        schema: GeneralCampaignSchema,
      },
    ]),
    PlanModule,
  ],
  controllers: [GeneralCampaignController],
  providers: [GeneralCampaignService],
  exports: [GeneralCampaignService],
})
export class GeneralCampaignModule {}
