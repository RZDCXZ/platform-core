import { ApiProperty, OmitType } from "@nestjs/swagger";
import { Expose } from "class-transformer";
import { IsMongoId, IsNotEmpty } from "class-validator";

import { SMSSignatureDoc } from "../entities/sms-signature.entity";

export class CreateSMSSignatureDto extends OmitType(SMSSignatureDoc, [
  "project",
  "provider",
  "updateBy",
  "deleteAt",
  "deleteBy",
]) {
  /**
   * 项目ID
   */
  @IsNotEmpty()
  @IsMongoId()
  @Expose({ name: "projectId" })
  @ApiProperty({ name: "projectId" })
  project!: string;

  /**
   * 提供商ID
   */
  @IsNotEmpty()
  @IsMongoId()
  @Expose({ name: "providerId" })
  @ApiProperty({ name: "providerId" })
  provider!: string;
}
