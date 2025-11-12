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
  "tunedLLMBackup",
  "voiceBackup",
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
  tunedLLMBackupId?: string | null;

  /**
   * 声音资源Id
   */
  @IsOptional()
  @IsMongoId()
  voiceId?: string;

  /**
   * 备用声音资源Id
   */
  @IsOptional()
  @IsMongoId()
  voiceBackupId?: string | null;
  /**
   * labels
   */
  @IsOptional()
  @IsMongoId({ each: true })
  labelIds?: string[];
}
