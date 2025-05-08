import { Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";

import { PlanModule } from "src/plan";

import { CampaignController } from "./campaign.controller";
import { CampaignService } from "./campaign.service";
import { Campaign, CampaignSchema } from "./entities/campaign.entity";

@Module({
  imports: [
    MongooseModule.forFeature([
      {
        name: Campaign.name,
        schema: CampaignSchema,
      },
    ]),
    PlanModule,
  ],
  controllers: [CampaignController],
  providers: [CampaignService],
  exports: [CampaignService],
})
export class CampaignModule {}
