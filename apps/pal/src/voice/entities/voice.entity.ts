import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { ApiProperty, IntersectionType } from "@nestjs/swagger";
import { Type } from "class-transformer";
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsMongoId,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
} from "class-validator";
import { Document } from "mongoose";
import autopopulate from "mongoose-autopopulate";

import { helper } from "src/lib/mongoose-helper";
import { SortFields } from "src/lib/sort";
import { MongoEntity } from "src/mongo";
import { TtsModel } from "src/tts-model";

@Schema()
@SortFields(["displayOrder"])
export class VoiceDoc {
  /**
   * 头像
   */
  @IsOptional()
  @IsString()
  @Prop()
  avatar?: string;

  /**
   * 声音名称
   */
  @IsNotEmpty()
  @IsString()
  @Prop()
  name: string;

  /**
   * 声优
   */
  @IsOptional()
  @IsString()
  @Prop()
  voicer?: string;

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
   * 配置参数
   */
  @IsOptional()
  @IsString()
  @Prop()
  parameter?: string;

  /**
   * 演示文本
   */
  @IsOptional()
  @IsString()
  @Prop()
  showcase?: string;

  /**
   * 演示音频
   */
  @IsOptional()
  @IsString()
  @Prop()
  showcaseAudio?: string;

  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  @Prop({ default: 0 })
  displayOrder?: number;

  /**
   * 原语音
   */
  @IsOptional()
  @IsString()
  @Prop()
  originalVoice?: string;

  /**
   * 波形采样率
   */
  @IsOptional()
  @IsNumber({}, { each: true })
  @Type(() => Number)
  @Prop()
  @ApiProperty({
    type: [Number],
    minItems: 128,
    maxItems: 2048,
  })
  @ArrayMinSize(128)
  @ArrayMaxSize(2048)
  showcaseAudioWaveSamples?: number[];

  /**
   * 音频的播放时长（单位 ms）
   */
  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  @Prop()
  showcaseAudioDurationMilliSec?: number;
}

export const VoiceSchema = helper(SchemaFactory.createForClass(VoiceDoc));
export class Voice extends IntersectionType(VoiceDoc, MongoEntity) {}
export type VoiceDocument = Voice & Document;

// auto populate
VoiceSchema.plugin(autopopulate);
