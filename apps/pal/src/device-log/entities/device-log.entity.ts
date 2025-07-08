import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { ApiProperty, IntersectionType } from "@nestjs/swagger";
import { Type } from "class-transformer";
import {
  IsBoolean,
  IsEnum,
  IsJSON,
  IsMongoId,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
} from "class-validator";
import { Document } from "mongoose";

import { helper } from "src/lib/mongoose-helper";
import { MongoEntity } from "src/mongo";

export const DEVICE_LOG_INDEX = ["source", "type", "userId", "createAt"];

export enum DeviceLogSource {
  /**
   * 用户
   */
  USER = "USER",
  /**
   * AIOT
   */
  AIOT = "AIOT",
  /**
   * 系统
   */
  SYSTEM = "SYSTEM",
}

export enum DeviceLogType {
  /**
   * 物理设备绑定
   */
  VD_BINDING_CHANGED = "VD_BINDING_CHANGED",
  /**
   * 修改虚拟设备
   */
  VD_UPDATED = "VD_UPDATED",
  /**
   * 邀请家庭成员
   */
  VD_INVITATION = "VD_INVITATION",
  /**
   * 新建虚拟设备
   */
  VD_CREATED = "VD_CREATED",
  /**
   * 删除虚拟设备
   */
  VD_DELETED = "VD_DELETED",
  /**
   * 报告生成
   */
  VD_REPORT_CREATED = "VD_REPORT_CREATED",
  /**
   * 多元评分
   */
  VD_MIT_UPDATED = "VD_MIT_UPDATED",

  /**
   * 荣格评分
   */
  VD_JT_UPDATED = "VD_JT_UPDATED",

  /**
   * 称号
   */
  VD_EPITHET_UPDATED = "VD_EPITHET_UPDATED",
  /**
   * 成就更新
   */
  VD_ACHIEVEMENT_UPDATED = "VD_ACHIEVEMENT_UPDATED",
  /**
   * 输入消息
   */
  AIOT_INPUT_MESSAGE = "AIOT_INPUT_MESSAGE",
  /**
   * 输出消息
   */
  AITO_OUTPUT_MESSAGE = "AITO_OUTPUT_MESSAGE",
  /**
   * 输入指令
   */
  AITO_INPUT_COMMAND = "AITO_INPUT_COMMAND",
  /**
   * 输出指令
   */
  AITO_OUTPUT_COMMAND = "AITO_OUTPUT_COMMAND",
  /**
   * 积分增加
   */
  USER_POINT_ADDED = "USER_POINT_ADDED",
  /**
   * 积分减少
   */
  USER_POINT_SUBTRACTED = "USER_POINT_SUBTRACTED",
  /**
   * 兑换F卡
   */
  UFT_OWNERSHIP_CHANED = "UFT_OWNERSHIP_CHANED",
}

/**
 * 内容适度
 */
@Schema({ _id: false })
export class ModerationDoc {
  @IsNotEmpty()
  @IsBoolean()
  @Prop()
  flagged: boolean;
}
export const ModerationSchema = SchemaFactory.createForClass(ModerationDoc);
export class Moderation extends ModerationDoc {}

@Schema()
export class DeviceLogDoc {
  /**
   * 来源
   */
  @IsNotEmpty()
  @IsEnum(DeviceLogSource)
  @ApiProperty({
    enum: DeviceLogSource,
    enumName: "DeviceLogSource",
  })
  @Prop({ index: true })
  source: DeviceLogSource;

  /**
   * 类别
   */
  @IsNotEmpty()
  @IsEnum(DeviceLogType)
  @ApiProperty({
    enum: DeviceLogType,
    enumName: "DeviceLogType",
  })
  @Prop({ index: true })
  type: DeviceLogType;

  /**
   * 用户ID
   */
  @IsNotEmpty()
  @IsMongoId()
  @Prop({ index: true })
  userId: string;

  /**
   * 用户 scope
   */
  @IsOptional()
  @IsString()
  @Prop()
  userScope?: string;

  /**
   * 用户ID数组
   */
  @IsOptional()
  @IsMongoId({ each: true })
  @Prop()
  userIds?: string[];

  /**
   * 虚拟设备 ID 数组数组
   */
  @IsOptional()
  @IsMongoId({ each: true })
  @Prop({ index: true })
  virtualDeviceIds?: string[];

  /**
   * aiot 的设备 ID 数组
   */
  @IsOptional()
  @IsMongoId({ each: true })
  @Prop()
  gearIds?: string[];

  /**
   * 角色 ID 数组
   */
  @IsOptional()
  @IsMongoId({ each: true })
  @Prop()
  characterIds?: string[];

  /**
   * 聊天主题 ID 数组
   */
  @IsOptional()
  @IsMongoId({ each: true })
  @Prop()
  chatTopicIds?: string[];

  /**
   * 成就 ID 数组
   */
  @IsOptional()
  @IsMongoId({ each: true })
  @Prop()
  achievementIds?: string[];

  /**
   * 成就类别 ID 数组
   */
  @IsOptional()
  @IsMongoId({ each: true })
  @Prop()
  achievementTypeIds?: string[];

  /**
   * 成就进度 ID 数组
   */
  @IsOptional()
  @IsMongoId({ each: true })
  @Prop()
  achievementProgressIds?: string[];

  /**
   * 日志详情
   */
  @IsOptional()
  @IsJSON()
  @Prop()
  payload?: string;

  /**
   * 内容适度
   */
  @IsOptional()
  @Type(() => Moderation)
  @Prop({ type: ModerationSchema })
  moderation?: Moderation;

  /**
   * series数组
   */
  @IsOptional()
  @IsNumber({}, { each: true })
  @Type(() => Number)
  @Prop()
  deviceSeries?: number[];

  /**
   * uft ID 数组
   */
  @IsOptional()
  @IsMongoId({ each: true })
  @Prop()
  userFigurineTokenIds?: string[];
}

export const DeviceLogSchema = helper(
  SchemaFactory.createForClass(DeviceLogDoc),
);
export class DeviceLog extends IntersectionType(DeviceLogDoc, MongoEntity) {}
export type DeviceLogDocument = DeviceLog & Document;

DeviceLogSchema.index({
  source: 1,
  type: 1,
  userId: 1,
  createAt: -1,
  updateAt: -1,
});
DeviceLogSchema.index({
  createAt: -1,
  updateAt: -1,
});
DeviceLogSchema.index({
  userId: 1,
  virtualDeviceIds: 1,
  createAt: -1,
  updateAt: -1,
});

DeviceLogSchema.index({
  virtualDeviceIds: 1,
  type: 1,
  createAt: 1,
  updateAt: 1,
});
DeviceLogSchema.index({
  gearIds: 1,
  type: 1,
  createAt: 1,
  updateAt: 1,
});
DeviceLogSchema.index({
  userIds: 1,
  type: 1,
  createAt: 1,
  updateAt: 1,
});
