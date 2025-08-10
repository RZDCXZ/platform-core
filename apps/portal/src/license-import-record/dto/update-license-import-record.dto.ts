import { ApiProperty, OmitType, PartialType } from "@nestjs/swagger";
import { Expose } from "class-transformer";
import { IsMongoId, IsOptional } from "class-validator";

import { LicenseImportRecordDoc } from "../entities/license-import-record.entity";

export class UpdateLicenseImportRecordDto extends PartialType(
  OmitType(LicenseImportRecordDoc, ["partner"]),
) {
  /**
   * 合作伙伴ID
   */
  @IsOptional()
  @IsMongoId()
  @Expose({ name: "partnerId" })
  @ApiProperty({ name: "partnerId" })
  partner?: string;
}
