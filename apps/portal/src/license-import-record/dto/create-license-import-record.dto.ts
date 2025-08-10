import { ApiProperty, OmitType } from "@nestjs/swagger";
import { Expose } from "class-transformer";
import { IsMongoId, IsNotEmpty } from "class-validator";

import { LicenseImportRecordDoc } from "../entities/license-import-record.entity";

export class CreateLicenseImportRecordDto extends OmitType(LicenseImportRecordDoc, [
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
  @Expose({ name: "partnerId" })
  @ApiProperty({ name: "partnerId" })
  partner!: string;
}
