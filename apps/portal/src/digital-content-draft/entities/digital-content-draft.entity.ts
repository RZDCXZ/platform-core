import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { ApiProperty, IntersectionType } from "@nestjs/swagger";
import { Type } from "class-transformer";
import {
  IsEnum,
  IsMongoId,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Min,
  ValidateNested,
} from "class-validator";
import { Document } from "mongoose";

import { helper } from "src/lib/mongoose-helper";
import { MongoBaseDoc, MongoEntity } from "src/mongo";

/**
 * 状态
 */
export enum DigitalContentDraftStatus {
  /**
   * 待定
   */
  PENDING = "PENDING",

  /**
   * 未评审
   */
  ASSIGNED = "ASSIGNED",

  /**
   * 拒绝入库
   */
  REJECTED = "REJECTED",

  /**
   * 批准入库
   */
  APPROVED = "APPROVED",

  /**
   * 已存储
   */
  STORED = "STORED",
}
/**
 * 类型
 */
export enum DigitalContentDraftType {
  /**
   * 音轨
   */
  AUDIO_TRACK = "AUDIO_TRACK",
}

/**
 *音轨类型的数字内容元数据
 */
@Schema({ _id: false })
class AudioTrackMetadataDoc {
  /**
   * 标题
   */
  @IsOptional()
  @IsString()
  @Prop()
  title?: string;
  /**
   * 作者
   */
  @IsOptional()
  @IsString()
  @Prop()
  author?: string;
  /**
   * 歌词
   */
  @IsOptional()
  @IsString()
  @Prop()
  lyrics?: string;
  /**
   * 分类
   */
  @IsOptional()
  @IsString()
  @Prop()
  genre?: string;
  /**
   * 封面图url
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
   * 专辑
   */
  @IsOptional()
  @IsString()
  @Prop()
  albumName?: string;
  /**
   * 播放开始时间，单位是毫秒（ms），大于等于 0
   */
  @IsOptional()
  @IsNumber()
  @Prop()
  @Min(0)
  cutPrefixMillisec?: number;
  /**
   * 播放结束时间，单位是毫秒（ms），大于等于 0
   */
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Prop()
  cutSuffixMillisec?: number;
  /**
   * 总时长，单位是毫秒（ms），大于等于 0
   */
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Prop()
  durationMillisec?: number;
}

const AudioTrackMetadatachema = SchemaFactory.createForClass(
  AudioTrackMetadataDoc,
);
class AudioTrackMetadata extends AudioTrackMetadataDoc {}

/**
 * 数字内容评审
 */
@Schema()
export class DigitalContentDraftDoc extends MongoBaseDoc {
  /**
   * 数字内容名称
   */
  @IsOptional()
  @IsString()
  @Prop()
  title?: string;

  /**
   * 文件 URL
   */
  @IsNotEmpty()
  @IsString()
  @Prop()
  url!: string;

  /**
   * 备注
   */
  @IsOptional()
  @IsString()
  @Prop()
  annotation?: string;
  /**
   * 被分配人 ID
   */
  @IsOptional()
  @IsMongoId()
  @Prop()
  assignTo?: string;

  /**
   * 状态
   */
  @IsOptional()
  @IsEnum(DigitalContentDraftStatus)
  @ApiProperty({
    enum: DigitalContentDraftStatus,
    enumName: "DigitalContentDraftStatus",
  })
  @Prop()
  status?: DigitalContentDraftStatus;

  /**
   * 类型
   */
  @IsNotEmpty()
  @IsEnum(DigitalContentDraftType)
  @ApiProperty({
    enum: DigitalContentDraftType,
    enumName: "DigitalContentDraftType",
  })
  @Prop()
  type!: DigitalContentDraftType;

  /**
   * 音轨类型的数字内容元数据
   */
  @IsOptional()
  @ValidateNested()
  @Type(() => AudioTrackMetadata)
  @Prop({ type: AudioTrackMetadatachema })
  audioTrackMetadata?: AudioTrackMetadata;

  /**
   * 曲库ID，关联曲库资源
   */
  @IsOptional()
  @IsMongoId()
  @Prop()
  audioTrackId?: string;

  /**
   * 由AI生成并评审的标签
   */
  @IsOptional()
  @IsString({ each: true })
  @Prop([String])
  tags?: string[];
}

export const DigitalContentDraftSchema = helper(
  SchemaFactory.createForClass(DigitalContentDraftDoc),
);
export class DigitalContentDraft extends IntersectionType(
  DigitalContentDraftDoc,
  MongoEntity,
) {}
export type DigitalContentDraftDocument = DigitalContentDraft & Document;
