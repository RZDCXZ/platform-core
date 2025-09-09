import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { IntersectionType } from "@nestjs/swagger";
import { VoiceBaseDoc } from "@repo/shared-module/voice/entities/voice.entity";
import { IsMongoId, IsOptional } from "class-validator";
import { Document } from "mongoose";
import autopopulate from "mongoose-autopopulate";

import { helper } from "src/lib/mongoose-helper";
import { MongoEntity } from "src/mongo";
import { TtsModel } from "src/tts-model";

@Schema()
export class VoiceDoc extends VoiceBaseDoc {
  /**
   * 声音模型
   */
  @IsOptional()
  @IsMongoId()
  @Prop({
    type: String,
    ref: TtsModel.name,
    autopopulate: true,
  })
  ttsModel?: TtsModel;
  /**
   * 声音模型(备用)
   */
  @IsOptional()
  @IsMongoId()
  @Prop({
    type: String,
    ref: TtsModel.name,
    autopopulate: true,
  })
  ttsModelIdBackup?: TtsModel;
}

export const VoiceSchema = helper(SchemaFactory.createForClass(VoiceDoc));
export class Voice extends IntersectionType(VoiceDoc, MongoEntity) {}
export type VoiceDocument = Voice & Document;

// auto populate
VoiceSchema.plugin(autopopulate);
