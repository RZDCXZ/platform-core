import { Prop, Schema } from "@nestjs/mongoose";
import { ApiProperty } from "@nestjs/swagger";
import { Type } from "class-transformer";
import {
  IsEnum,
  IsJSON,
  IsMongoId,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
} from "class-validator";

import { DeviceLogSource, DeviceLogType } from "./enums";
import { Moderation, ModerationSchema } from "./moderation.entity";

@Schema()
export class DeviceLogBaseDoc {
  /**
   * 来源
   */
  @IsNotEmpty()
  @IsEnum(DeviceLogSource)
  @ApiProperty({
    enum: DeviceLogSource,
    enumName: "DeviceLogSource",
    description: "来源",
    required: true,
  })
  @Prop({ index: true })
  source!: DeviceLogSource;

  /**
   * 类别
   */
  @IsNotEmpty()
  @IsEnum(DeviceLogType)
  @ApiProperty({
    enum: DeviceLogType,
    enumName: "DeviceLogType",
    description: "类别",
    required: true,
  })
  @Prop({ index: true })
  type!: DeviceLogType;

  /**
   * 用户ID
   */
  @IsNotEmpty()
  @IsMongoId()
  @ApiProperty({
    type: String,
    description: "用户ID",
    required: true,
  })
  @Prop({ index: true })
  userId!: string;

  /**
   * 用户 scope
   */
  @IsOptional()
  @IsString()
  @ApiProperty({
    type: String,
    description: "用户 scope",
    required: false,
  })
  @Prop()
  userScope?: string;

  /**
   * 用户ID数组
   */
  @IsOptional()
  @IsMongoId({ each: true })
  @ApiProperty({
    type: [String],
    description: "用户ID数组",
    required: false,
  })
  @Prop()
  userIds?: string[];

  /**
   * 虚拟设备 ID 数组数组
   */
  @IsOptional()
  @IsMongoId({ each: true })
  @ApiProperty({
    type: [String],
    description: "虚拟设备 ID 数组数组",
    required: false,
  })
  @Prop({ index: true })
  virtualDeviceIds?: string[];

  /**
   * 设备 ID 数组
   */
  @IsOptional()
  @IsMongoId({ each: true })
  @ApiProperty({
    type: [String],
    description: "设备 ID 数组",
    required: false,
  })
  @Prop()
  gearIds?: string[];

  /**
   * 角色 ID 数组
   */
  @IsOptional()
  @IsMongoId({ each: true })
  @ApiProperty({
    type: [String],
    description: "角色 ID 数组",
    required: false,
  })
  @Prop()
  characterIds?: string[];

  /**
   * 聊天主题 ID 数组
   */
  @IsOptional()
  @IsMongoId({ each: true })
  @ApiProperty({
    type: [String],
    description: "聊天主题 ID 数组",
    required: false,
  })
  @Prop()
  chatTopicIds?: string[];

  /**
   * 成就 ID 数组
   */
  @IsOptional()
  @IsMongoId({ each: true })
  @ApiProperty({
    type: [String],
    description: "成就 ID 数组",
    required: false,
  })
  @Prop()
  achievementIds?: string[];

  /**
   * 成就类别 ID 数组
   */
  @IsOptional()
  @IsMongoId({ each: true })
  @ApiProperty({
    type: [String],
    description: "成就类别 ID 数组",
    required: false,
  })
  @Prop()
  achievementTypeIds?: string[];

  /**
   * 成就进度 ID 数组
   */
  @IsOptional()
  @IsMongoId({ each: true })
  @ApiProperty({
    type: [String],
    description: "成就进度 ID 数组",
    required: false,
  })
  @Prop()
  achievementProgressIds?: string[];

  /**
   * 日志详情
   */
  @IsOptional()
  @IsJSON()
  @ApiProperty({
    type: String,
    description: "日志详情",
    required: false,
  })
  @Prop()
  payload?: string;

  /**
   * 内容适度
   */
  @IsOptional()
  @Type(() => Moderation)
  @ApiProperty({
    type: Moderation,
    description: "内容适度",
    required: false,
  })
  @Prop({ type: ModerationSchema })
  moderation?: Moderation;

  /**
   * series数组
   */
  @IsOptional()
  @IsNumber({}, { each: true })
  @Type(() => Number)
  @ApiProperty({
    type: [Number],
    description: "series数组",
    required: false,
  })
  @Prop()
  deviceSeries?: number[];

  /**
   * uft ID 数组
   */
  @IsOptional()
  @IsMongoId({ each: true })
  @ApiProperty({
    type: [String],
    description: "uft ID 数组",
    required: false,
  })
  @Prop()
  userFigurineTokenIds?: string[];
}
