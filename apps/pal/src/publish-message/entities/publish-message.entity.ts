import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { ApiProperty, IntersectionType } from "@nestjs/swagger";
import {
  IsArray,
  IsEnum,
  IsMongoId,
  IsNotEmpty,
  IsOptional,
  IsString,
} from "class-validator";
import { Document } from "mongoose";

import { helper } from "src/lib/mongoose-helper";
import { MongoEntity } from "src/mongo";

export enum PublishMessageStatus {
  /**
   * 待发送
   */
  CREATED = "CREATED",

  /**
   * 发送中
   */
  DELIVERING = "DELIVERING",

  /**
   * 已发送
   */
  DELIVERED = "DELIVERED",
}

export enum MessageType {
  /**
   * 报告生成
   */
  VD_REPORT_CREATED = "VD_REPORT_CREATED",

  /**
   * 成就获得
   */
  VD_ACHIEVEMENT_CREATED = "VD_ACHIEVEMENT_CREATED",

  /**
   * 系统消息
   */
  SYSTEM_MESSAGE = "SYSTEM_MESSAGE",

  /**
   * 新角色
   */
  NEW_CHARACTER = "NEW_CHARACTER",

  /**
   * 新声音
   */
  NEW_VOICE = "NEW_VOICE",

  /**
   * 新版本APP
   */
  NEW_APP_VERSION = "NEW_APP_VERSION",

  /**
   * 新版本设备
   */
  NEW_DEVICE_VERSION = "NEW_DEVICE_VERSION",
}

export enum MessageResourceType {
  /**
   * 报告
   */
  REPORT = "REPORT",

  /**
   * 成就
   */
  ACHIEVEMENT = "ACHIEVEMENT",

  /**
   * 角色
   */
  CHARACTER = "CHARACTER",

  /**
   * 声音
   */
  VOICE = "VOICE",

  /**
   * 设备
   */
  DEVICE = "DEVICE",
}

export class MessageResource {
  @IsNotEmpty()
  @IsEnum(MessageResourceType)
  @ApiProperty({
    enum: MessageResourceType,
    enumName: "MessageResourceType",
  })
  type: MessageResourceType;

  @IsNotEmpty()
  @IsMongoId()
  id: string;
}

@Schema()
export class PublishMessageDoc {
  /**
   * 标题
   */
  @IsNotEmpty()
  @IsString()
  @Prop()
  title: string;

  /**
   * 类型
   */
  @IsNotEmpty()
  @IsEnum(MessageType)
  @ApiProperty({
    enum: MessageType,
    enumName: "MessageType",
  })
  @Prop()
  type: MessageType;

  /**
   * 状态
   */
  @IsNotEmpty()
  @IsEnum(PublishMessageStatus)
  @ApiProperty({
    enum: PublishMessageStatus,
    enumName: "PublishMessageStatus",
  })
  @Prop({ default: PublishMessageStatus.CREATED })
  status: PublishMessageStatus;

  /**
   * 副标题
   */
  @IsNotEmpty()
  @IsString()
  @Prop()
  subtitle: string;

  /**
   * Text格式内容
   */
  @IsOptional()
  @IsString()
  @Prop()
  contentTxt?: string;

  /**
   * Markdown格式内容
   */
  @IsOptional()
  @IsString()
  @Prop()
  contentMd?: string;

  /**
   * 涉及资源列表
   */
  @IsOptional()
  @IsArray()
  @Prop({
    type: [MessageResource],
    default: [],
  })
  resources?: MessageResource[];

  /**
   * 创建者ID
   */
  @IsOptional()
  @IsMongoId()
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
   * 收件人ID列表
   */
  @IsOptional()
  @IsMongoId({ each: true })
  @Prop()
  recipients?: string[];

  /**
   * 相关链接
   */
  @IsOptional()
  @IsString()
  @Prop()
  url?: string;
}

export const PublishMessageSchema = helper(
  SchemaFactory.createForClass(PublishMessageDoc),
);
export class PublishMessage extends IntersectionType(
  PublishMessageDoc,
  MongoEntity,
) {}
export type PublishMessageDocument = PublishMessage & Document;
