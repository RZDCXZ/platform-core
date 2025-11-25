import { ApiProperty, PickType } from "@nestjs/swagger";
import { Expose } from "class-transformer";
import { IsMongoId, IsNotEmpty } from "class-validator";

import { GicGenRecordDoc } from "src/gic-gen-record/entities/gic-gen-record.entity";

export class CreateGicGenRecordDto extends PickType(GicGenRecordDoc, [
  "tags",
  "quantity",
  "week",
  "deviceMfrId",
  "deviceSellerId",
]) {
  /**
   * 促销Id
   */
  @IsNotEmpty()
  @IsMongoId()
  @Expose({ name: "generalCampaignId" })
  @ApiProperty({ name: "generalCampaignId" })
  generalCampaign: string;
}
