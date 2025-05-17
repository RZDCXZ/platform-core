import { Voice } from "@haivivi/pal-sdk-ts-fetch";
import { ApiProperty, IntersectionType } from "@nestjs/swagger";
import { removeUndefinedProperties } from "@repo/ts-utils/helpers";
import { Type } from "class-transformer";
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
} from "class-validator";

import { SortFields } from "src/lib/sort";
import { MongoEntity } from "src/mongo";

@SortFields(["displayOrder"])
export class PalAppVoiceDoc {
  /**
   * 头像
   */
  @IsOptional()
  @IsString()
  avatar?: string;

  /**
   * 声音名称
   */
  @IsNotEmpty()
  @IsString()
  name: string;

  /**
   * 声优
   */
  @IsOptional()
  @IsString()
  voicer?: string;

  /**
   * 演示文本
   */
  @IsOptional()
  @IsString()
  showcase?: string;

  /**
   * 演示音频
   */
  @IsOptional()
  @IsString()
  showcaseAudio?: string;

  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  displayOrder?: number;

  /**
   * 波形采样率
   */
  @IsOptional()
  @IsNumber({}, { each: true })
  @Type(() => Number)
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
  showcaseAudioDurationMilliSec?: number;
}

export class PalAppVoice extends IntersectionType(PalAppVoiceDoc, MongoEntity) {
  static transToInstance(voice: Voice) {
    if (!voice) return null;
    const palappVoice = new PalAppVoice();
    palappVoice.avatar = voice.avatar;
    palappVoice.createAt = voice.createAt;
    palappVoice.createBy = voice.createBy;
    palappVoice.displayOrder = voice.displayOrder;
    palappVoice.id = voice.id;
    palappVoice.name = voice.name;
    palappVoice.showcase = voice.showcase;
    palappVoice.showcaseAudio = voice.showcaseAudio;
    palappVoice.updateAt = voice.updateAt;
    palappVoice.updateBy = voice.updateBy;
    palappVoice.voicer = voice.voicer;
    palappVoice.showcaseAudioWaveSamples = voice.showcaseAudioWaveSamples;
    palappVoice.showcaseAudioDurationMilliSec =
      voice.showcaseAudioDurationMilliSec;
    return removeUndefinedProperties(palappVoice);
  }
}
