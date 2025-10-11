import { OmitType } from "@nestjs/swagger";
import { IsMongoId, IsOptional } from "class-validator";

import { CharacterDoc } from "../entities/character.entity";

export class CreateCharacterDto extends OmitType(CharacterDoc, [
  "tags",
  "tunedLLM",
  "voice",
  "deviceNum",
  "triggerCount",
  "figurineCount",
  "labels",
  "tunedLLMIdBackup",
] as const) {
  /**
   * 标签
   */
  @IsOptional()
  @IsMongoId({ each: true })
  tagIds?: string[];

  /**
   * 预训练模型Id
   */
  @IsOptional()
  @IsMongoId()
  tunedLLMId?: string;

  /**
   * 备用预训练模型Id
   */
  @IsOptional()
  @IsMongoId()
  tunedLLMIdBackupId?: string | null;

  /**
   * 声音资源Id
   */
  @IsOptional()
  @IsMongoId()
  voiceId?: string;

  /**
   * labels
   */
  @IsOptional()
  @IsMongoId({ each: true })
  labelIds?: string[];
}
