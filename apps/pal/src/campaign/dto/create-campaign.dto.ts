import { OmitType } from "@nestjs/swagger";
import { IsMongoId, IsNotEmpty, IsNumber } from "class-validator";

import { CampaignDoc } from "../entities/campaign.entity";

export class CreateCampaignDto extends OmitType(CampaignDoc, [
  "freePlan",
] as const) {
  @IsNotEmpty()
  @IsNumber()
  quantity: number;

  @IsNotEmpty()
  @IsMongoId()
  planId: string;
}
