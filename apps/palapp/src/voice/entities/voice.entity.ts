import { Voice } from '@haivivi-platform/pal-sdk-ts';
import { IntersectionType } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsNotEmpty, IsNumber, IsOptional, IsString } from 'class-validator';

import { iosStringToDate } from 'src/lib/lang/time';
import { removeUndefinedProperties } from 'src/lib/lang/tsHelpers';
import { SortFields } from 'src/lib/sort';
import { MongoEntity } from 'src/mongo';

@SortFields(['displayOrder'])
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
  @IsNotEmpty()
  @IsString()
  voicer: string;

  /**
   * 演示文本
   */
  @IsNotEmpty()
  @IsString()
  showcase: string;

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
}

export class PalAppVoice extends IntersectionType(PalAppVoiceDoc, MongoEntity) {
  static transToInstance(voice: Voice) {
    if (!voice) return null;
    const palappVoice = new PalAppVoice();
    palappVoice.avatar = voice.avatar;
    palappVoice.createAt = iosStringToDate(voice.createAt);
    palappVoice.createBy = voice.createBy;
    palappVoice.displayOrder = voice.displayOrder;
    palappVoice.id = voice.id;
    palappVoice.name = voice.name;
    palappVoice.showcase = voice.showcase;
    palappVoice.showcaseAudio = voice.showcaseAudio;
    palappVoice.updateAt = iosStringToDate(voice.updateAt);
    palappVoice.updateBy = voice.updateBy;
    palappVoice.voicer = voice.voicer;
    return removeUndefinedProperties(palappVoice);
  }
}
