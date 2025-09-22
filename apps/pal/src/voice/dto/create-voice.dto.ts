import { OmitType } from "@nestjs/swagger";
import { IsMongoId, IsOptional } from "class-validator";

import { VoiceDoc } from "../entities/voice.entity";

export class CreateVoiceDto extends OmitType(VoiceDoc, [
  "ttsModel",
  "ttsModelIdBackup",
  "labels",
] as const) {
  /**
   * 声音模型Id
   */
  @IsOptional()
  @IsMongoId()
  ttsModelId?: string;
  /**
   * 声音模型(备用)Id
   */
  @IsOptional()
  @IsMongoId()
  ttsModelIdBackupId?: string | null;

  /**
   * labels
   */
  @IsOptional()
  @IsMongoId({ each: true })
  labelIds?: string[];
}
