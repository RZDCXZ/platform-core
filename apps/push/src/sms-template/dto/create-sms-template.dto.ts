import { ApiProperty, OmitType } from "@nestjs/swagger";
import { Expose } from "class-transformer";
import { IsMongoId, IsNotEmpty, IsOptional } from "class-validator";

import { SMSTemplateDoc } from "../entities/sms-template.entity";

export class CreateSMSTemplateDto extends OmitType(SMSTemplateDoc, [
  "project",
  "provider",
  "smsSignature",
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

  /**
   * 短信签名ID
   */
  @IsOptional()
  @IsMongoId()
  @Expose({ name: "smsSignatureId" })
  @ApiProperty({ name: "smsSignatureId" })
  smsSignature?: string;
}
