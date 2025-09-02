import { OmitType } from "@nestjs/swagger";
import { IsMongoId, IsOptional } from "class-validator";

import { VoiceDoc } from "../entities/voice.entity";

export class CreateVoiceDto extends OmitType(VoiceDoc, [
  "ttsModel",
  "labels",
] as const) {
  /**
   * 声音模型Id
   */
  @IsOptional()
  @IsMongoId()
  ttsModelId?: string;

  /**
   * labels
   */
  @IsOptional()
  @IsMongoId({ each: true })
  labelIds?: string[];
}
