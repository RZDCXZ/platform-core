import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { ApiProperty, IntersectionType } from "@nestjs/swagger";
import { Type } from "class-transformer";
import {
  IsArray,
  IsBoolean,
  IsDate,
  IsEnum,
  IsJSON,
  IsMongoId,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  ValidateNested,
} from "class-validator";
import { Document } from "mongoose";
import autopopulate from "mongoose-autopopulate";

import { Channel } from "src/channel/entities/channel.entity";
import { helper } from "src/lib/mongoose-helper";
import { SortFields } from "src/lib/sort";
import { MongoBaseDoc, MongoEntity } from "src/mongo";
import { Project } from "src/project/entities/project.entity";
import { SMSTemplate } from "src/sms-template/entities/sms-template.entity";

// 消息渠道枚举
export enum MessageChannel {
  APP_PUSH = "APP_PUSH",
  SMS = "SMS",
  EMAIL = "EMAIL",
  INBOX = "INBOX",
}

// 消息状态枚举
export enum MessageStatus {
  DRAFT = "DRAFT", // 草稿
  PENDING = "PENDING", // 待发送
  SENDING = "SENDING", // 发送中
  SENT = "SENT", // 已发送
  FAILED = "FAILED", // 发送失败
  RECALLED = "RECALLED", // 已撤回
  EXPIRED = "EXPIRED", // 已过期
}

export enum MessagePushActionEnum {
  URL = "URL",
  INTERNAL_ACTION = "INTERNAL_ACTION",
}

@Schema({ _id: false })
export class AppPushContentActionDoc {
  @IsNotEmpty()
  @IsEnum(MessagePushActionEnum)
  @ApiProperty({
    enum: MessagePushActionEnum,
    enumName: "MessagePushActionEnum",
  })
  @Prop()
  type!: MessagePushActionEnum;

  /**
   * URL、深链接或内部动作
   */
  @IsNotEmpty()
  @IsString()
  @Prop()
  value!: string;
}
export const AppPushContentActionSchema = SchemaFactory.createForClass(
  AppPushContentActionDoc,
);
export class AppPushContentAction extends AppPushContentActionDoc {}

@Schema({ _id: false })
export class AppPushContentLanguageItemDoc {
  /**
   * 语言
   */
  @IsNotEmpty()
  @IsString()
  @Prop()
  languageCode!: string;

  /**
   * 推送标题
   */
  @IsOptional()
  @IsString()
  @Prop()
  title?: string;

  /**
   * 推送内容
   */
  @IsNotEmpty()
  @IsString()
  @Prop()
  body!: string;

  /**
   * 图标URL
   */
  @IsOptional()
  @IsString()
  @Prop()
  icon?: string;

  /**
   * 大图URL
   */
  @IsOptional()
  @IsString()
  @Prop()
  imageUrl?: string;

  /**
   * 提示音
   */
  @IsOptional()
  @IsString()
  @Prop()
  sound?: string;

  /**
   * 角标数
   */
  @IsOptional()
  @IsNumber()
  @Prop()
  badge?: number;

  @IsOptional()
  @Type(() => AppPushContentAction)
  @Prop({ type: AppPushContentActionSchema })
  @ValidateNested()
  action?: AppPushContentAction;

  /**
   * 展示样式类型
   */
  @IsOptional()
  @IsString()
  @Prop()
  displayType?: string;

  /**
   * 展示样式
   */
  @IsOptional()
  @IsString()
  @Prop()
  displayStyle?: string;

  /**
   * 额外数据
   */
  @IsOptional()
  @IsJSON()
  @Prop()
  extras?: string;
}
export const AppPushContentLanguageItemSchema = SchemaFactory.createForClass(
  AppPushContentLanguageItemDoc,
);
export class AppPushContentLanguageItem extends AppPushContentLanguageItemDoc {}

@Schema({ _id: false })
export class AppPushContentDoc {
  /**
   * 渠道
   */
  @IsNotEmpty()
  @IsMongoId()
  @Prop({
    type: String,
    ref: "Channel",
    autopopulate: true,
  })
  channel!: Channel;

  @IsNotEmpty()
  @Type(() => AppPushContentLanguageItem)
  @Prop({ type: [AppPushContentLanguageItem] })
  @ValidateNested({ each: true })
  languageItems!: AppPushContentLanguageItem[];
}

export const AppPushContentSchema =
  SchemaFactory.createForClass(AppPushContentDoc);
export class AppPushContent extends AppPushContentDoc {}

@Schema({ _id: false })
export class SMSContentLanguageItemDoc {
  /**
   * 语言
   */
  @IsNotEmpty()
  @IsString()
  @Prop()
  languageCode!: string;

  /**
   * 短信签名
   */
  @IsNotEmpty()
  @IsString()
  @Prop()
  signature!: string;

  /**
   * 短信模板
   */
  @IsNotEmpty()
  @IsMongoId()
  @Prop({
    type: String,
    ref: "SMSTemplate",
    autopopulate: true,
  })
  template!: SMSTemplate;

  /**
   * 模板变量
   */
  @IsOptional()
  @IsJSON()
  @Prop()
  variables?: string;
}
export const SMSContentLanguageItemSchema = SchemaFactory.createForClass(
  SMSContentLanguageItemDoc,
);
export class SMSContentLanguageItem extends SMSContentLanguageItemDoc {}

@Schema({ _id: false })
export class SMSContentDoc {
  /**
   * 渠道
   */
  @IsNotEmpty()
  @IsMongoId()
  @Prop({
    type: String,
    ref: "Channel",
    autopopulate: true,
  })
  channel!: Channel;

  @IsNotEmpty()
  @Type(() => SMSContentLanguageItem)
  @Prop({ type: [SMSContentLanguageItem] })
  @ValidateNested({ each: true })
  languageItems!: SMSContentLanguageItem[];
}

export const SMSContentSchema = SchemaFactory.createForClass(SMSContentDoc);
export class SMSContent extends SMSContentDoc {}

@Schema({ _id: false })
export class EmailAttachmentDoc {
  /**
   * 附件名称
   */
  @IsNotEmpty()
  @IsString()
  @Prop()
  name!: string;

  /**
   * 内容类型
   */
  @IsNotEmpty()
  @IsString()
  @Prop()
  contentType!: string;

  /**
   * 附件内容
   */
  @IsNotEmpty()
  @IsString()
  @Prop()
  content!: string;
}

export const EmailAttachmentSchema =
  SchemaFactory.createForClass(EmailAttachmentDoc);
export class EmailAttachment extends EmailAttachmentDoc {}

@Schema({ _id: false })
export class EmailFromDoc {
  /**
   * 发件人邮箱
   */
  @IsNotEmpty()
  @IsString()
  @Prop()
  email!: string;

  /**
   * 发件人名称
   */
  @IsOptional()
  @IsString()
  @Prop()
  name?: string;
}
export const EmailFromSchema = SchemaFactory.createForClass(EmailFromDoc);
export class EmailFrom extends EmailFromDoc {}

@Schema({ _id: false })
export class EmailContentLanguageItemDoc {
  /**
   * 语言
   */
  @IsNotEmpty()
  @IsString()
  @Prop()
  languageCode!: string;

  /**
   * 邮件主题
   */
  @IsNotEmpty()
  @IsString()
  @Prop()
  subject!: string;

  /**
   * 纯文本内容
   */
  @IsNotEmpty()
  @IsString()
  @Prop()
  textBody!: string;

  /**
   * HTML内容
   */
  @IsNotEmpty()
  @IsString()
  @Prop()
  htmlBody!: string;

  /**
   * 附件
   */
  @IsNotEmpty()
  @Type(() => EmailAttachment)
  @Prop({
    type: [EmailAttachment],
    default: [],
  })
  @ValidateNested({ each: true })
  attachments?: EmailAttachment[];

  /**
   * 发件人
   */
  @IsOptional()
  @Type(() => EmailFrom)
  @Prop({ type: EmailFromSchema })
  @ValidateNested()
  from?: EmailFrom;

  /**
   * 回复地址
   */
  @IsOptional()
  @IsString()
  @Prop()
  replyTo?: string;
}
export const EmailContentLanguageItemSchema = SchemaFactory.createForClass(
  EmailContentLanguageItemDoc,
);
export class EmailContentLanguageItem extends EmailContentLanguageItemDoc {}

@Schema({ _id: false })
export class EmailContentDoc {
  /**
   * 渠道
   */
  @IsNotEmpty()
  @IsMongoId()
  @Prop({
    type: String,
    ref: "Channel",
    autopopulate: true,
  })
  channel!: Channel;

  @IsNotEmpty()
  @Type(() => EmailContentLanguageItem)
  @Prop({ type: [EmailContentLanguageItem] })
  @ValidateNested({ each: true })
  languageItems!: EmailContentLanguageItem[];
}
export const EmailContentSchema = SchemaFactory.createForClass(EmailContentDoc);
export class EmailContent extends EmailContentDoc {}

export class InboxContentLanguageItemDoc {
  /**
   * 语言
   */
  @IsNotEmpty()
  @IsString()
  @Prop()
  languageCode!: string;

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
   * Markdown内容
   */
  @IsOptional()
  @IsString()
  @Prop()
  markdown?: string;

  @IsOptional()
  @Type(() => AppPushContentAction)
  @Prop({ type: AppPushContentActionSchema })
  @ValidateNested()
  action?: AppPushContentAction;

  /**
   * 是否置顶
   */
  @IsOptional()
  @IsBoolean()
  @Prop()
  isPinned?: boolean;

  /**
   * 过期时间(秒)
   */
  @IsOptional()
  @IsNumber()
  @Prop()
  expireAfter?: number;

  /**
   * 额外数据
   */
  @IsOptional()
  @IsJSON()
  @Prop()
  extras?: string;
}
export const InboxContentLanguageItemSchema = SchemaFactory.createForClass(
  InboxContentLanguageItemDoc,
);
export class InboxContentLanguageItem extends InboxContentLanguageItemDoc {}
@Schema({ _id: false })
export class InboxContentDoc {
  /**
   * 渠道
   */
  @IsNotEmpty()
  @IsMongoId()
  @Prop({
    type: String,
    ref: "Channel",
    autopopulate: true,
  })
  channel!: Channel;

  @IsNotEmpty()
  @Type(() => InboxContentLanguageItem)
  @Prop({ type: [InboxContentLanguageItem] })
  @ValidateNested({ each: true })
  languageItems!: InboxContentLanguageItem[];
}
export const InboxContentSchema = SchemaFactory.createForClass(InboxContentDoc);
export class InboxContent extends InboxContentDoc {}

@Schema({ _id: false })
export class MessageContentDoc {
  @IsOptional()
  @Type(() => AppPushContent)
  @Prop({ type: AppPushContentSchema })
  @ValidateNested()
  appPush?: AppPushContent;

  @IsOptional()
  @Type(() => InboxContent)
  @Prop({ type: InboxContentSchema })
  @ValidateNested()
  inbox?: InboxContent;

  @IsOptional()
  @Type(() => SMSContent)
  @Prop({ type: SMSContentSchema })
  @ValidateNested()
  sms?: SMSContent;

  @IsOptional()
  @Type(() => EmailContent)
  @Prop({ type: EmailContentSchema })
  @ValidateNested()
  email?: EmailContent;
}
export const MessageContentSchema =
  SchemaFactory.createForClass(MessageContentDoc);
export class MessageContent extends MessageContentDoc {}

@Schema({ _id: false })
export class MessageStatusSummaryDoc {
  /**
   * 总接收者数
   */
  @IsNotEmpty()
  @IsNumber()
  @Prop()
  total!: number;

  /**
   * 发送成功数
   */
  @IsNotEmpty()
  @IsNumber()
  @Prop()
  sent!: number;

  /**
   * 送达数
   */
  @IsNotEmpty()
  @IsNumber()
  @Prop()
  delivered!: number;

  /**
   * 已读数
   */
  @IsNotEmpty()
  @IsNumber()
  @Prop()
  read!: number;

  /**
   * 发送失败数量
   */
  @IsNotEmpty()
  @IsNumber()
  @Prop()
  failed!: number;
}
export const MessageStatusSummarySchema = SchemaFactory.createForClass(
  MessageStatusSummaryDoc,
);
export class MessageStatusSummary extends MessageStatusSummaryDoc {}

@Schema({ _id: false })
export class LastActiveTimeDoc {
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  @Prop()
  start?: Date;

  @IsOptional()
  @IsDate()
  @Type(() => Date)
  @Prop()
  end?: Date;
}
export const LastActiveTimeSchema =
  SchemaFactory.createForClass(LastActiveTimeDoc);
export class LastActiveTime extends LastActiveTimeDoc {}

@Schema({ _id: false })
export class RecipientFilterDoc {
  /**
   * 最近活跃时间
   */
  @IsOptional()
  @Type(() => LastActiveTime)
  @Prop({ type: LastActiveTimeSchema })
  @ValidateNested()
  lastActiveTime?: LastActiveTime;

  /**
   * 平台
   */
  @IsOptional()
  @IsArray()
  @Prop({
    type: [String],
    default: [],
  })
  platform?: string[];
}
export const RecipientFilterSchema =
  SchemaFactory.createForClass(RecipientFilterDoc);
export class RecipientFilter extends RecipientFilterDoc {}

@Schema({ _id: false })
export class MessageRecipientsDoc {
  /**
   * 指定用户ID
   */
  @IsOptional()
  @IsArray()
  @Prop({
    type: [String],
    default: [],
  })
  userIds?: string[];

  /**
   * 用户组ID
   */
  @IsOptional()
  @IsArray()
  @Prop({
    type: [String],
    default: [],
  })
  groupIds?: string[];

  /**
   * 用户标签
   */
  @IsOptional()
  @IsArray()
  @Prop({
    type: [String],
    default: [],
  })
  tags?: string[];

  /**
   * 筛选条件
   */
  @IsOptional()
  @Type(() => RecipientFilter)
  @Prop({ type: RecipientFilterSchema })
  @ValidateNested()
  filter?: RecipientFilter;
}
export const MessageRecipientsSchema =
  SchemaFactory.createForClass(MessageRecipientsDoc);
export class MessageRecipients extends MessageRecipientsDoc {}

@Schema({ collection: "push_messages" })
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
  project!: Project;
  /**
   * 消息标题
   */
  @IsNotEmpty()
  @IsString()
  @Prop()
  title!: string;

  /**
   * 渠道特定内容
   */
  @IsOptional()
  @Type(() => MessageContent)
  @Prop({ type: MessageContentSchema })
  @ValidateNested()
  contents?: MessageContent;

  /**
   * 标签
   */
  @IsOptional()
  @IsString({ each: true })
  @Prop({ type: [String] })
  tags?: string[];

  /**
   * 发送状态
   */
  @IsNotEmpty()
  @IsEnum(MessageStatus)
  @ApiProperty({
    enum: MessageStatus,
    enumName: "MessageStatus",
  })
  @Prop()
  status!: MessageStatus;

  @IsOptional()
  @Type(() => MessageStatusSummary)
  @Prop({ type: MessageStatusSummarySchema })
  @ValidateNested()
  statusSummary?: MessageStatusSummary;

  /**
   * 计划发送时间
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  @Prop()
  scheduledAt?: Date;

  /**
   * 消息过期时间
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  @Prop()
  expiresAt?: Date;

  /**
   * 用户选择条件，默认所有人
   * 如果不传recipients或者当recipients={}和null时为查询所有人
   * 如果传了内部字段则按照筛选结果计算
   */
  @IsOptional()
  @Type(() => MessageRecipients)
  @Prop({ type: MessageRecipientsSchema })
  @ValidateNested()
  recipients?: MessageRecipients;

  @IsOptional()
  @IsJSON()
  @Prop()
  extras?: string;
}
export const MessageSchema = helper(SchemaFactory.createForClass(MessageDoc));
export class Message extends IntersectionType(MessageDoc, MongoEntity) {}
export type MessageDocument = Message & Document;
MessageSchema.plugin(autopopulate);
