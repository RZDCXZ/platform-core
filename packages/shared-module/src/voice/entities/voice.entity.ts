import { Prop } from "@nestjs/mongoose";
import { ApiProperty } from "@nestjs/swagger";
import { Type } from "class-transformer";
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
} from "class-validator";

import { VoicePrompts } from "./voice-prompts.entity";
import { SortFields } from "../../common/sort";

@SortFields(["displayOrder"])
export class VoiceBaseDoc {
  /**
   * 头像
   */
  @IsOptional()
  @IsString()
  @ApiProperty({
    type: String,
    description: "头像",
    required: false,
  })
  @Prop()
  avatar?: string;

  /**
   * 声音名称
   */
  @IsNotEmpty()
  @IsString()
  @ApiProperty({
    type: String,
    description: "声音名称",
    required: true,
  })
  @Prop()
  name!: string;

  /**
   * 声优
   */
  @IsOptional()
  @IsString()
  @ApiProperty({
    type: String,
    description: "声优",
    required: false,
  })
  @Prop()
  voicer?: string;

  /**
   * 配置参数
   */
  @IsOptional()
  @IsString()
  @ApiProperty({
    type: String,
    description: "配置参数",
    required: false,
  })
  @Prop()
  parameter?: string;

  /**
   * 演示文本
   */
  @IsOptional()
  @IsString()
  @ApiProperty({
    type: String,
    description: "演示文本",
    required: false,
  })
  @Prop()
  showcase?: string;

  /**
   * 演示音频
   */
  @IsOptional()
  @IsString()
  @ApiProperty({
    type: String,
    description: "演示音频",
    required: false,
  })
  @Prop()
  showcaseAudio?: string;

  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  @ApiProperty({
    type: Number,
    description: "展示顺序",
    required: false,
    default: 0,
  })
  @Prop({ default: 0 })
  displayOrder?: number;

  /**
   * 原语音
   */
  @IsOptional()
  @IsString()
  @ApiProperty({
    type: String,
    description: "原语音",
    required: false,
  })
  @Prop()
  originalVoice?: string;

  /**
   * 波形采样率
   */
  @IsOptional()
  @IsNumber({}, { each: true })
  @Type(() => Number)
  @ApiProperty({
    type: [Number],
    description: "波形采样率",
    required: false,
    minItems: 128,
    maxItems: 2048,
  })
  @ArrayMinSize(128)
  @ArrayMaxSize(2048)
  @Prop()
  showcaseAudioWaveSamples?: number[];

  /**
   * 音频的播放时长（单位 ms）
   */
  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  @ApiProperty({
    type: Number,
    description: "音频的播放时长（单位 ms）",
    required: false,
  })
  @Prop()
  showcaseAudioDurationMilliSec?: number;

  /**
   * 声音提示词
   */
  @IsOptional()
  @ApiProperty({
    type: VoicePrompts,
    description: "声音提示词",
    required: false,
  })
  @Prop({ type: VoicePrompts })
  voicePrompts?: VoicePrompts;
}
