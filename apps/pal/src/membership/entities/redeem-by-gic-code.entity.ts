import { ApiProperty } from "@nestjs/swagger";
import { IsNotEmpty } from "class-validator";

import { GeneralCampaign } from "src/general-campaign";

export class RedeemByGicCodeResult {
  /**
   * 促销
   */
  @IsNotEmpty()
  @ApiProperty({ type: () => GeneralCampaign, description: "促销" })
  generalCampaign: GeneralCampaign;
}
