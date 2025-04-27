import { OmitType, PartialType } from "@nestjs/swagger";
import { IsMongoId, IsOptional } from "class-validator";

import { ERPSyncRecordDoc } from "../entities/erp-sync-record.entity";

export class UpdateERPSyncRecordDto extends PartialType(
  OmitType(ERPSyncRecordDoc, ["partner"]),
) {
  /**
   * 合作伙伴ID
   */
  @IsOptional()
  @IsMongoId()
  partnerId?: string;
}
