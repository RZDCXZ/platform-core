import { OmitType } from "@nestjs/swagger";
import { IsMongoId, IsNotEmpty, IsNumber } from "class-validator";

import { GeneralCampaignDoc } from "../entities/general-campaign.entity";

export class CreateGeneralCampaignDto extends OmitType(GeneralCampaignDoc, [
  "freePlan",
] as const) {
  @IsNotEmpty()
  @IsNumber()
  quantity: number;

  @IsNotEmpty()
  @IsMongoId()
  planId: string;
}
