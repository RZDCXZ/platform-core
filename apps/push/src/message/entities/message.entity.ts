import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { ApiProperty, IntersectionType } from "@nestjs/swagger";
import { Type } from "class-transformer";
import {
  IsDate,
  IsEnum,
  IsMongoId,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  ValidateNested,
} from "class-validator";
import { Document } from "mongoose";
import autopopulate from "mongoose-autopopulate";

import { helper } from "src/lib/mongoose-helper";
import { SortFields } from "src/lib/sort";
import { MongoBaseDoc, MongoEntity } from "src/mongo";

// 消息状态枚举
export enum MessageStatus {
  DRAFT = "DRAFT", // 草稿
  PENDING = "PENDING", // 待发送
  SENDING = "SENDING", // 发送中
  SENT = "SENT", // 已发送
  FAILED = "FAILED", // 发送失败
  REVOKED = "REVOKED", // 已撤回
  EXPIRED = "EXPIRED", // 已过期
  DELETED = "DELETED", // 已删除
}

// 渠道类型枚举
export enum ChannelType {
  APP_PUSH = "APP_PUSH",
  SMS = "SMS",
  MKTSMS = "MKTSMS",
  EMAIL = "EMAIL",
  MKTEMAIL = "MKTEMAIL",
}

// 邮件类型枚举
export enum EmailType {
  NODEMAILER = "NODEMAILER",
  POSTMARK = "POSTMARK",
}

// 消息推送动作枚举
export enum MessagePushActionEnum {
  URL = "URL",
  INTERNAL_ACTION = "INTERNAL_ACTION",
}

// 基础渠道配置
@Schema({
  _id: false,
  discriminatorKey: "channelType",
})
export class MessageChannelConfigDoc {
  /**
   * 渠道类型
   */
  @IsNotEmpty()
  @IsEnum(ChannelType)
  @ApiProperty({
    enum: ChannelType,
    enumName: "ChannelType",
  })
  @Prop()
  channelType!: ChannelType;
}
export const MessageChannelConfigSchema = SchemaFactory.createForClass(
  MessageChannelConfigDoc,
);
export class MessageChannelConfig extends MessageChannelConfigDoc {}

// 短信渠道配置
@Schema({ _id: false })
export class SmsMsgChannelConfigDoc extends MessageChannelConfigDoc {
  /**
   * 短信模版Id
   */
  @IsNotEmpty()
  @IsString()
  @Prop()
  smsTemplateId!: string;

  /**
   * 签名
   */
  @IsNotEmpty()
  @IsString()
  @Prop()
  signature!: string;
}
export const SmsMsgChannelConfigSchema = SchemaFactory.createForClass(
  SmsMsgChannelConfigDoc,
);
export class SmsMsgChannelConfig extends SmsMsgChannelConfigDoc {}

// 营销短信渠道配置
@Schema({ _id: false })
export class MktSmsMsgChannelConfigDoc extends MessageChannelConfigDoc {
  /**
   * 短信模版Id
   */
  @IsNotEmpty()
  @IsString()
  @Prop()
  smsTemplateId!: string;

  /**
   * 签名
   */
  @IsNotEmpty()
  @IsString()
  @Prop()
  signature!: string;
}
export const MktSmsMsgChannelConfigSchema = SchemaFactory.createForClass(
  MktSmsMsgChannelConfigDoc,
);
export class MktSmsMsgChannelConfig extends MktSmsMsgChannelConfigDoc {}

// 邮件渠道配置
@Schema({ _id: false })
export class EmailMsgChannelConfigDoc extends MessageChannelConfigDoc {
  /**
   * 邮件类型
   */
  @IsNotEmpty()
  @IsEnum(EmailType)
  @ApiProperty({
    enum: EmailType,
    enumName: "EmailType",
  })
  @Prop()
  emailType!: EmailType;

  /**
   * 邮件内容
   */
  @IsNotEmpty()
  @IsString()
  @Prop()
  content!: string;
}
export const EmailMsgChannelConfigSchema = SchemaFactory.createForClass(
  EmailMsgChannelConfigDoc,
);
export class EmailMsgChannelConfig extends EmailMsgChannelConfigDoc {}

// 营销邮件渠道配置
@Schema({ _id: false })
export class MktEmailMsgChannelConfigDoc extends MessageChannelConfigDoc {
  /**
   * 邮件类型
   */
  @IsNotEmpty()
  @IsEnum(EmailType)
  @ApiProperty({
    enum: EmailType,
    enumName: "EmailType",
  })
  @Prop()
  emailType!: EmailType;

  /**
   * 邮件内容
   */
  @IsNotEmpty()
  @IsString()
  @Prop()
  content!: string;
}
export const MktEmailMsgChannelConfigSchema = SchemaFactory.createForClass(
  MktEmailMsgChannelConfigDoc,
);
export class MktEmailMsgChannelConfig extends MktEmailMsgChannelConfigDoc {}

// 消息发送统计信息
@Schema({ _id: false })
export class StatusSummaryDoc {
  /**
   * 收件人总数
   */
  @IsNotEmpty()
  @IsNumber()
  @Prop({ default: 0 })
  recipientCount!: number;

  /**
   * 发送成功数
   */
  @IsNotEmpty()
  @IsNumber()
  @Prop({ default: 0 })
  sentCount!: number;

  /**
   * 送达数
   */
  @IsNotEmpty()
  @IsNumber()
  @Prop({ default: 0 })
  deliveredCount!: number;

  /**
   * 已读数
   */
  @IsNotEmpty()
  @IsNumber()
  @Prop({ default: 0 })
  readCount!: number;

  /**
   * 发送失败数量
   */
  @IsNotEmpty()
  @IsNumber()
  @Prop({ default: 0 })
  failedCount!: number;
}
export const StatusSummarySchema =
  SchemaFactory.createForClass(StatusSummaryDoc);
export class StatusSummary extends StatusSummaryDoc {}

// 消息实体
@Schema({ collection: "push_message" })
@SortFields(["scheduledAt", "expiresAt"])
export class MessageDoc extends MongoBaseDoc {
  /**
   * 项目
   */
  @IsNotEmpty()
  @IsMongoId()
  @Prop({
    type: String,
    ref: "Project",
    autopopulate: true,
  })
  project!: string; // 字符串ID引用Project

  /**
   * 消息标题
   */
  @IsNotEmpty()
  @IsString()
  @Prop()
  title!: string;

  /**
   * 标签
   */
  @IsOptional()
  @IsString({ each: true })
  @Prop({ type: [String] })
  tags?: string[];

  /**
   * 收件人id集合，为空时给项目下所有的收件人发送消息
   */
  @IsOptional()
  @IsString({ each: true })
  @Prop({ type: [String] })
  recipient?: string[];

  /**
   * 渠道信息配置
   */
  @IsNotEmpty()
  @Type(() => MessageChannelConfig)
  @Prop({ type: [MessageChannelConfigSchema] })
  @ValidateNested({ each: true })
  channelConfig!: MessageChannelConfig[];

  /**
   * 消息统计信息
   */
  @IsOptional()
  @Type(() => StatusSummary)
  @Prop({ type: StatusSummarySchema })
  @ValidateNested()
  statusSummary?: StatusSummary;

  /**
   * 消息状态
   */
  @IsNotEmpty()
  @IsEnum(MessageStatus)
  @ApiProperty({
    enum: MessageStatus,
    enumName: "MessageStatus",
  })
  @Prop()
  messageStatus!: MessageStatus;

  /**
   * 消息过期时间
   */
  @IsNotEmpty()
  @IsDate()
  @Type(() => Date)
  @Prop()
  expiresAt!: Date;

  /**
   * 计划发送时间，为空则立即发送
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  @Prop()
  scheduledAt?: Date;

  /**
   * 消息队列Id
   */
  @IsOptional()
  @IsString()
  @Prop()
  jobId?: string;
}

export const MessageSchema = helper(SchemaFactory.createForClass(MessageDoc));
export class Message extends IntersectionType(MessageDoc, MongoEntity) {}
export type MessageDocument = Message & Document;
MessageSchema.plugin(autopopulate);
