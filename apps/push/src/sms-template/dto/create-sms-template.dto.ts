import { OmitType } from "@nestjs/swagger";
import { IsMongoId, IsNotEmpty } from "class-validator";

import { SMSTemplateDoc } from "../entities/sms-template.entity";

export class CreateSMSTemplateDto extends OmitType(SMSTemplateDoc, [
  "project",
  "updateBy",
  "deleteAt",
  "deleteBy",
]) {
  /**
   * 项目ID
   */
  @IsNotEmpty()
  @IsMongoId()
  projectId!: string;
}
