import { PickType } from "@nestjs/swagger";
import { IsMongoId, IsNotEmpty } from "class-validator";

import { DgcGenRecordDoc } from "../entities/dgc-gen-record.entity";

export class CreateDgcGenRecordDto extends PickType(DgcGenRecordDoc, [
  "tags",
  "quantity",
]) {
  /**
   * 促销Id
   */
  @IsNotEmpty()
  @IsMongoId()
  campaignId: string;
}
