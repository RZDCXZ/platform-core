import { OmitType } from "@nestjs/swagger";
import { IsMongoId, IsNotEmpty, IsOptional, IsString } from "class-validator";

import { RecipientDoc } from "../entities/recipient.entity";

export class CreateRecipientDto extends OmitType(RecipientDoc, [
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

  /**
   * 电话号码
   */
  @IsOptional()
  @IsString()
  phone?: string;
}
