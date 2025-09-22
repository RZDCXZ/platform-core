import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { IntersectionType } from "@nestjs/swagger";
import {
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Min,
} from "class-validator";
import { Document } from "mongoose";

import { helper } from "src/lib/mongoose-helper";
import { MongoBaseDoc, MongoEntity } from "src/mongo";

/**
 * 音轨实体
 */
@Schema()
export class AudioTrackDoc extends MongoBaseDoc {
  /**
   * 歌曲标题
   */
  @IsNotEmpty()
  @IsString()
  @Prop()
  title!: string;

  /**
   * 存储地址
   */
  @IsNotEmpty()
  @IsString()
  @Prop()
  url!: string;

  /**
   * 歌曲描述
   */
  @IsOptional()
  @IsString()
  @Prop()
  description?: string;

  /**
   * 作者
   */
  @IsOptional()
  @IsString()
  @Prop()
  artist?: string;

  /**
   * 歌词
   */
  @IsOptional()
  @IsString()
  @Prop()
  lyrics?: string;

  /**
   * 风格
   */
  @IsOptional()
  @IsString()
  @Prop()
  genre?: string;

  /**
   * 封面图片URL
   */
  @IsOptional()
  @IsString()
  @Prop()
  coverUrl?: string;

  /**
   * 发布时间
   */
  @IsOptional()
  @IsString()
  @Prop()
  publishTime?: string;

  /**
   * 专辑名称
   */
  @IsOptional()
  @IsString()
  @Prop()
  albumName?: string;

  /**
   * 歌曲时长（毫秒）
   */
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Prop()
  durationMillisec?: number;

  /**
   * 标签
   */
  @IsOptional()
  @IsString({ each: true })
  @Prop([String])
  tags?: string[];
}

export const AudioTrackSchema = helper(
  SchemaFactory.createForClass(AudioTrackDoc),
);

export class AudioTrack extends IntersectionType(AudioTrackDoc, MongoEntity) {}

export type AudioTrackDocument = AudioTrack & Document;
