import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { ApiProperty, IntersectionType } from "@nestjs/swagger";
import { IsEnum, IsMongoId, IsNotEmpty, IsOptional } from "class-validator";
import { Document } from "mongoose";

import { helper } from "src/lib/mongoose-helper";
import { MongoEntity } from "src/mongo";

export enum HourlyCharAggType {
  CHARACTER_EVENT = "CHARACTER_EVENT",
  GEAR_ACTIVE = "GEAR_ACTIVE",
}

@Schema()
export class HourlyCharAggDoc {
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
  @IsEnum(HourlyCharAggType)
  @ApiProperty({
    enum: HourlyCharAggType,
    enumName: "HourlyCharAggType",
  })
  @Prop()
  type: HourlyCharAggType;

  // 角色 ID
  @IsOptional()
  @IsMongoId()
  @Prop({ index: true })
  characterId?: string;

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
}

export const HourlyCharAggSchema = helper(
  SchemaFactory.createForClass(HourlyCharAggDoc),
);
export class HourlyCharAgg extends IntersectionType(
  HourlyCharAggDoc,
  MongoEntity,
) {}
export type HourlyCharAggDocument = HourlyCharAggDoc & Document;

HourlyCharAggSchema.index(
  {
    startTime: 1,
    type: 1,
    characterId: 1,
  },
  {
    unique: true,
    sparse: true,
  },
);
