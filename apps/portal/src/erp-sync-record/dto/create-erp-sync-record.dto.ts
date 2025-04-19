import { OmitType } from "@nestjs/swagger";
import { IsMongoId, IsNotEmpty } from "class-validator";

import { ERPSyncRecordDoc } from "../entities/erp-sync-record.entity";

export class CreateERPSyncRecordDto extends OmitType(ERPSyncRecordDoc, [
  "partner",
  "status",
  "result",
  "log",
]) {
  /**
   * 合作伙伴ID
   */
  @IsNotEmpty()
  @IsMongoId()
  partnerId!: string;
}
