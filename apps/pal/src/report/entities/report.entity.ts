import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { ApiProperty, IntersectionType } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsArray,
  IsDate,
  IsEnum,
  IsHexColor,
  IsMongoId,
  IsNotEmpty,
  IsNumber,
  IsNumberString,
  IsOptional,
  IsString,
  Min,
} from 'class-validator';
import { Document, SchemaTypes } from 'mongoose';
import autopopulate from 'mongoose-autopopulate';

import { helper } from 'src/lib/mongoose-helper';
import { MongoEntity } from 'src/mongo';
import { VirtualDevice } from 'src/virtual-device';

export enum ReportStatus {
  /**
   * 正在生成
   */
  DOING = 'DOING',

  /**
   * 生成完成
   */
  DONE = 'DONE',

  /**
   * 生成失败
   */
  ERROR = 'ERROR',
}

/**
 * 内容schema
 */
@Schema({ _id: false })
class ContentDoc {
  @IsNotEmpty()
  @IsString()
  @Prop()
  title: string;

  @IsNotEmpty()
  @IsString()
  @Prop()
  content: string;

  @IsNotEmpty()
  @IsHexColor()
  @Prop()
  color: string;

  @IsNotEmpty()
  @IsNumberString()
  @Prop()
  score: string;
}

/**
 * 每日时长
 */
@Schema({ _id: false })
class DailyDurationDoc {
  @IsNotEmpty()
  @IsDate()
  @Type(() => Date)
  @Prop()
  date: Date;

  /**
   * 时长(分钟)
   */
  @IsNotEmpty()
  @IsNumber()
  @Type(() => Number)
  @Min(0)
  @Prop()
  minutes: number;
}

/**
 * 情绪统计
 */
class EmotionStatDoc {
  @IsNotEmpty()
  @IsString()
  @Prop()
  title: string;

  @IsNotEmpty()
  @IsString()
  @Prop()
  content: string;

  @IsNotEmpty()
  @IsNumber()
  @Type(() => Number)
  @Min(0)
  @Prop()
  percent: number;

  @IsNotEmpty()
  @IsHexColor()
  @Prop()
  color: string;
}

/**
 * hightlight word 词表
 */
@Schema({ _id: false })
class HightlightWordDoc {
  @IsNotEmpty()
  @IsString()
  @Prop()
  word: string;

  @IsOptional()
  @IsString()
  @Prop()
  unicodeIcon: string;

  @IsOptional()
  @IsString()
  @Prop()
  iconUrl: string;

  @IsNotEmpty()
  @IsHexColor()
  @Prop()
  color: string;

  @IsNotEmpty()
  @IsNumberString()
  @Prop()
  score: string;
}

@Schema()
export class ReportDoc {
  /**
   * 标题
   */
  @IsNotEmpty()
  @IsString()
  @Prop()
  title: string;

  /**
   * 开始时间
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  @Prop()
  startAt?: Date;

  /**
   * 结束时间
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  @Prop()
  endAt?: Date;

  /**
   * 虚拟设备
   */
  @IsNotEmpty()
  @IsMongoId()
  @Prop({
    type: SchemaTypes.ObjectId,
    ref: VirtualDevice.name,
    autopopulate: true,
  })
  virtualDevice: VirtualDevice;

  /**
   * 设备SN
   */
  @IsOptional()
  @IsString()
  @Prop()
  deviceSn?: string;

  /**
   * 所属用户
   */
  @IsOptional()
  @IsString()
  @Prop()
  uid?: string;

  /**
   * 用户 scope
   */
  @IsOptional()
  @IsString()
  @Prop()
  userScope?: string;

  /**
   * 状态
   */
  @IsOptional()
  @IsEnum(ReportStatus)
  @ApiProperty({ enum: ReportStatus, enumName: 'ReportStatus' })
  @Prop({ default: ReportStatus.DOING })
  status?: string;

  /**
   * 内容总结
   */
  @IsOptional()
  @IsArray()
  @Prop({ type: [ContentDoc], default: [] })
  summary?: ContentDoc[];

  /**
   * 每日对话时长
   */
  @IsOptional()
  @IsArray()
  @Prop({ type: [DailyDurationDoc], default: [] })
  dailyDuration?: DailyDurationDoc[];

  /**
   * 对话时长同上周的环比数值, 百分制
   */
  @IsOptional()
  @IsNumberString()
  @Prop()
  weekDurationMetrics?: string;

  /**
   * 情绪统计
   */
  @IsOptional()
  @IsArray()
  @Prop({ type: [EmotionStatDoc], default: [] })
  emotionStat?: EmotionStatDoc[];

  /**
   * hightlight word 词表
   */
  @IsOptional()
  @IsArray()
  @Prop({ type: [HightlightWordDoc], default: [] })
  hightlightWord?: HightlightWordDoc[];
}

export const ReportSchema = helper(SchemaFactory.createForClass(ReportDoc));
export class Report extends IntersectionType(ReportDoc, MongoEntity) {}
export type ReportDocument = ReportDoc & Document;

// auto populate
ReportSchema.plugin(autopopulate);
