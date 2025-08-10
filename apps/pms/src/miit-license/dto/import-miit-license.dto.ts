import { IsNotEmpty, IsString } from "class-validator";

export class ImportMIITLicenseDto {
  /**
   * License import record ID
   */
  @IsString()
  @IsNotEmpty()
  licenseImportRecordId: string;
}
