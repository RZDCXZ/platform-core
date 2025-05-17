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
} from "class-validator";
import { Document } from "mongoose";

import { helper } from "src/lib/mongoose-helper";
import { MongoEntity } from "src/mongo";

export enum HourlyAggregationType {
  HOURLY_EVENT = "HOURLY_EVENT",
  GEAR_ACTIVE = "GEAR_ACTIVE",
}

@Schema()
export class HourlyAggregationDoc {
  // 开始时间(小时整点)
  @IsNotEmpty()
  @Prop({ index: true })
  startTime: Date;

  // 结束时间
  @IsNotEmpty()
  @Prop()
  endTime: Date;

  // 类型
  @IsNotEmpty()
  @IsEnum(HourlyAggregationType)
  @ApiProperty({
    enum: HourlyAggregationType,
    enumName: "HourlyAggregationType",
  })
  @Prop()
  type: HourlyAggregationType;

  // 角色 ID
  @IsOptional()
  @IsMongoId()
  @Prop({ index: true })
  characterId?: string;

  // 聊天主题 ID
  @IsOptional()
  @IsMongoId()
  @Prop({ index: true })
  chatTopicId?: string;

  // 当前时间区间内的在线设备总数
  @IsOptional()
  @Prop()
  onlineDevicesCount?: number;

  // 当前时间区间内的在线设备id
  @IsOptional()
  @IsMongoId({ each: true })
  @Prop()
  onlineDevices?: string[];

  // 当前时间区间内的 AI 输出字数
  @IsOptional()
  @Prop()
  aiOutputWordsTotal?: number;

  // 当前时间区间内的 对话条数，是人类对话条数+AI对话条数
  @IsOptional()
  @Prop()
  conversationCount?: number;

  // 当前时间区间内的人类输入字数
  @IsOptional()
  @Prop()
  humanInputWordsTotal?: number;

  // 当前时间区间内的激活设备总数
  @IsOptional()
  @Prop()
  activatedDevicesCount?: number;

  // 用户 scope
  @IsOptional()
  @IsString()
  @Prop()
  userScope?: string;

  // series
  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  @Prop()
  series?: number;
}

export const HourlyAggregationSchema = helper(
  SchemaFactory.createForClass(HourlyAggregationDoc),
);
export class HourlyAggregation extends IntersectionType(
  HourlyAggregationDoc,
  MongoEntity,
) {}
export type HourlyAggregationDocument = HourlyAggregationDoc & Document;

HourlyAggregationSchema.index(
  {
    startTime: 1,
    type: 1,
    characterId: 1,
    chatTopicId: 1,
    userScope: 1,
    series: 1,
  },
  {
    unique: true,
    sparse: true,
  },
);
