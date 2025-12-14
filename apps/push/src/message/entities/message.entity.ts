import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { ApiProperty, IntersectionType, getSchemaPath } from "@nestjs/swagger";
import { IsAfterDate } from "@repo/shared-module/common/validate";
import { Type } from "class-transformer";
import {
  IsDate,
  IsEnum,
  IsMongoId,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsPositive,
  IsString,
  ValidateNested,
} from "class-validator";
import { Document, SchemaTypes } from "mongoose";
import autopopulate from "mongoose-autopopulate";

import { helper } from "src/lib/mongoose-helper";
import { SortFields } from "src/lib/sort";
import { AppActionType } from "src/message/integration/app/app-sender";
import { MongoBaseDoc, MongoEntity } from "src/mongo";
import { Project } from "src/project/entities/project.entity";

/**
 * 消息状态枚举
 */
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

/**
 * 渠道类型枚举
 */
export enum ChannelType {
  SMS = "SMS",
  MKTSMS = "MKTSMS",
  EMAIL = "EMAIL",
  MKTEMAIL = "MKTEMAIL",
  APPPUSH = "APPPUSH",
  INBOX = "INBOX",
}

export enum ChannelExtrasKey {
  SMS = "sms",
  MKTSMS = "marketSms",
  EMAIL = "email",
  MKTEMAIL = "marketEmail",
  APPPUSH = "appPush",
  INBOX = "inbox",
}

/**
 * 数字内容类型枚举
 */
export enum MessageDigitalContentType {
  CHARACTOR = "CHARACTOR",
  CHAT_TOPIC = "CHAT_TOPIC",
}

export type MessageChannelConfig =
  | SmsMsgChannelConfig
  | MktSmsMsgChannelConfig
  | EmailMsgChannelConfig
  | MktEmailMsgChannelConfig
  | AppMsgChannelConfig
  | InboxMsgChannelConfig;

export class MessageChannelConfigBase {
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

  /**
   * 语言代码 (ISO 639-1 标准，如: zh, en, ja)
   */
  @IsNotEmpty()
  @IsString()
  @ApiProperty({
    description: "语言代码 (ISO 639-1 标准，如: zh, en, ja)",
    example: "zh",
  })
  @Prop()
  language!: string;

  /**
   * 自定义数据
   */
  @IsOptional()
  @IsString()
  @Prop()
  data?: string;
}

export class SmsMsgChannelConfigBase extends MessageChannelConfigBase {
  /**
   * 短信模版Id
   */
  @IsNotEmpty()
  @IsString()
  @Prop()
  smsTemplateId!: string;

  /**
   * 签名 ID
   */
  @IsNotEmpty()
  @IsString()
  @Prop()
  signatureId!: string;
}

// 普通短信渠道配置
export class SmsMsgChannelConfig extends SmsMsgChannelConfigBase {}

// 营销短信渠道配置
export class MktSmsMsgChannelConfig extends SmsMsgChannelConfigBase {}

// 邮件附件
export class EmailAttachment {
  /**
   * 附件文件名
   */
  @IsNotEmpty()
  @IsString()
  @Prop()
  filename!: string;

  /**
   * 附件URL
   */
  @IsNotEmpty()
  @IsString()
  @Prop()
  href!: string;

  /**
   * 附件文件类型
   */
  @IsOptional()
  @IsString()
  @Prop()
  contentType?: string;

  /**
   * 附件大小
   */
  @IsOptional()
  @IsNumber()
  @Prop()
  size?: number;
}

export class EmailMsgChannelConfigBase extends MessageChannelConfigBase {
  /**
   * 邮件标题
   */
  @IsNotEmpty()
  @IsString()
  @Prop()
  title!: string;

  /**
   * 邮件内容
   */
  @IsNotEmpty()
  @IsString()
  @Prop()
  content!: string;

  /**
   * 附件
   */
  @IsOptional()
  @ValidateNested({ each: true })
  @Type(() => EmailAttachment)
  @Prop({ type: [EmailAttachment] })
  attachments?: EmailAttachment[];

  /**
   * 发件人名称
   */
  @IsOptional()
  @IsString()
  @Prop()
  fromName?: string;

  /**
   * 回复地址
   */
  @IsOptional()
  @IsString()
  @Prop()
  replyTo?: string;
}

// 邮件渠道配置
export class EmailMsgChannelConfig extends EmailMsgChannelConfigBase {}

// 营销邮件渠道配置
export class MktEmailMsgChannelConfig extends EmailMsgChannelConfigBase {}

export class AppMsgChannelConfigBase extends MessageChannelConfigBase {
  /**
   * 推送标题
   */
  @IsNotEmpty()
  @IsString()
  @Prop()
  title!: string;

  /**
   * 推送内容
   */
  @IsNotEmpty()
  @IsString()
  @Prop()
  content!: string;

  /**
   * 角标数(正整数)
   */
  @IsOptional()
  @IsNumber()
  @IsPositive()
  @Prop()
  badge?: number;

  /**
   * 动作类型
   */
  @IsOptional()
  @IsEnum(AppActionType)
  @ApiProperty({
    enum: AppActionType,
    enumName: "AppActionType",
    required: false,
  })
  @Prop()
  action?: AppActionType;

  /**
   * 动作内容：URL地址或内部动作标识
   */
  @IsOptional()
  @IsString()
  @Prop()
  actionContent?: string;
}

// App推送渠道配置
export class AppMsgChannelConfig extends AppMsgChannelConfigBase {}

export class InboxMsgChannelConfigBase extends MessageChannelConfigBase {
  /**
   * 标题
   */
  @IsNotEmpty()
  @IsString()
  @Prop()
  title!: string;

  /**
   * 内容
   */
  @IsOptional()
  @IsString()
  @Prop()
  content?: string;

  /**
   * HTML内容
   */
  @IsOptional()
  @IsString()
  @Prop()
  html?: string;

  /**
   * MD格式内容
   */
  @IsOptional()
  @IsString()
  @Prop()
  markdown?: string;

  /**
   * 动作类型
   */
  @IsOptional()
  @IsEnum(AppActionType)
  @ApiProperty({
    enum: AppActionType,
    enumName: "AppActionType",
    required: false,
  })
  @Prop()
  action?: AppActionType;

  /**
   * 动作内容：URL地址或内部动作标识
   */
  @IsOptional()
  @IsString()
  @Prop()
  actionContent?: string;
}

// 站内信渠道配置
export class InboxMsgChannelConfig extends InboxMsgChannelConfigBase {}

/**
 * 数字内容
 */
export class MessageDigitalContent {
  /**
   * 资源类型
   */
  @IsNotEmpty()
  @IsEnum(MessageDigitalContentType)
  @ApiProperty({
    enum: MessageDigitalContentType,
    enumName: "MessageDigitalContentType",
  })
  @Prop()
  type!: MessageDigitalContentType;

  /**
   * 资源 ID
   */
  @IsNotEmpty()
  @IsMongoId()
  @Prop()
  resource!: string;
}

// 消息发送统计信息
export class StatusSummary {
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

// 消息实体
@Schema({ collection: "push_messages" })
@SortFields(["scheduledAt", "expiresAt"])
export class MessageDoc extends MongoBaseDoc {
  /**
   * 项目
   */
  @IsNotEmpty()
  @IsMongoId()
  @Prop({
    type: SchemaTypes.ObjectId,
    ref: Project.name,
    autopopulate: true,
  })
  project!: Project;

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
   * 数字内容
   */
  @IsOptional()
  @ValidateNested({ each: true })
  @Type(() => MessageDigitalContent)
  @Prop({ type: [MessageDigitalContent] })
  digitalContents?: MessageDigitalContent[];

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
  @ApiProperty({
    type: "array",
    oneOf: [
      { $ref: getSchemaPath(SmsMsgChannelConfig) },
      { $ref: getSchemaPath(MktSmsMsgChannelConfig) },
      { $ref: getSchemaPath(EmailMsgChannelConfig) },
      { $ref: getSchemaPath(MktEmailMsgChannelConfig) },
      { $ref: getSchemaPath(AppMsgChannelConfig) },
      { $ref: getSchemaPath(InboxMsgChannelConfig) },
    ],
  })
  @Type(() => MessageChannelConfigBase, {
    discriminator: {
      property: "channelType",
      subTypes: [
        {
          value: SmsMsgChannelConfig,
          name: ChannelType.SMS,
        },
        {
          value: MktSmsMsgChannelConfig,
          name: ChannelType.MKTSMS,
        },
        {
          value: EmailMsgChannelConfig,
          name: ChannelType.EMAIL,
        },
        {
          value: MktEmailMsgChannelConfig,
          name: ChannelType.MKTEMAIL,
        },
        {
          value: AppMsgChannelConfig,
          name: ChannelType.APPPUSH,
        },
        {
          value: InboxMsgChannelConfig,
          name: ChannelType.INBOX,
        },
      ],
    },
    keepDiscriminatorProperty: true,
  })
  @Prop({ type: [SchemaTypes.Mixed] })
  @ValidateNested()
  channelConfig!: MessageChannelConfig[];

  /**
   * 消息统计信息
   */
  @IsOptional()
  @Type(() => StatusSummary)
  @Prop({ type: StatusSummary })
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
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  @IsAfterDate()
  @IsAfterDate("scheduledAt")
  @Prop()
  expiresAt?: Date;

  /**
   * 计划发送时间，为空则立即发送
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  @IsAfterDate()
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
