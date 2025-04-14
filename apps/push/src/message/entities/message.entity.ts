import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { ApiProperty, IntersectionType } from '@nestjs/swagger';
import { Type } from 'class-transformer';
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
} from 'class-validator';

import { helper } from 'src/lib/mongoose-helper';
import { MongoBaseDoc, MongoEntity } from 'src/mongo';

// 消息渠道枚举
export enum MessageChannel {
  APP_PUSH = 'APP_PUSH',
  SMS = 'SMS',
  EMAIL = 'EMAIL',
  INBOX = 'INBOX',
  MKT_SMS = 'MKT_SMS', // 营销短信（营销类短信需要大批量推送，与送达率和费用有关）
  MKT_EMAIL = 'MKT_EMAIL', // 营销邮件（营销类邮件需要大批量推送，与送达率和费用有关）
}

// 消息类型枚举
export enum MessageType {
  SYS_NOTICE = 'SYS_NOTICE', // 系统通知
  SYS_ANNOUNCE = 'SYS_ANNOUNCE', // 系统公告
  SYS_MAINTENANCE = 'SYS_MAINTENANCE', // 系统维护通知
  SYS_ALERT = 'SYS_ALERT', // 系统警告

  ACC_LOGIN = 'ACC_LOGIN', // 登录通知
  ACC_SECURITY = 'ACC_SECURITY', // 账户安全
  ACC_VERIFY = 'ACC_VERIFY', // 验证通知

  BIZ_TASK = 'BIZ_TASK', // 任务相关
  BIZ_WORKFLOW = 'BIZ_WORKFLOW', // 工作流程
  BIZ_APPROVAL = 'BIZ_APPROVAL', // 审批相关

  MKT_CAMPAIGN = 'MKT_CAMPAIGN', // 营销活动
  MKT_PROMOTION = 'MKT_PROMOTION', // 促销信息

  RMD_TASK = 'RMD_TASK', // 任务提醒
  RMD_SCHEDULE = 'RMD_SCHEDULE', // 日程提醒
  RMD_DEADLINE = 'RMD_DEADLINE', // 截止提醒

  SMS_VERIFICATION = 'SMS_VERIFICATION', // 短信验证码
  SMS_NOTIFICATION = 'SMS_NOTIFICATION', // 短信通知
  SMS_MARKETING = 'SMS_MARKETING', // 营销短信
}

// 消息状态枚举
export enum MessageStatus {
  DRAFT = 'DRAFT', // 草稿
  PENDING = 'PENDING', // 待发送
  SENDING = 'SENDING', // 发送中
  SENT = 'SENT', // 已发送
  FAILED = 'FAILED', // 发送失败
  RECALLED = 'RECALLED', // 已撤回
  EXPIRED = 'EXPIRED', // 已过期
  DELETED = 'DELETED', // 已删除
}

export enum MessagePushActionEnum {
  URL = 'URL',
  INTERNAL_ACTION = 'INTERNAL_ACTION',
}

@Schema({ _id: false })
export class AppPushContentDoc {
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
  @IsString()
  @Prop()
  badge?: number;

  @IsOptional()
  @IsEnum(MessagePushActionEnum)
  @ApiProperty({
    enum: MessagePushActionEnum,
    enumName: 'MessagePushActionEnum',
  })
  @Prop()
  action?: MessagePushActionEnum;

  /**
   * 展示样式类型
   */
  @IsNotEmpty()
  @IsString()
  @Prop()
  displayType!: string;

  /**
   * 展示样式
   */
  @IsNotEmpty()
  @IsString()
  @Prop()
  displayStyle!: string;

  /**
   * 额外数据
   */
  @IsOptional()
  @IsJSON()
  @Prop()
  extras?: string;
}

export const AppPushContentSchema =
  SchemaFactory.createForClass(AppPushContentDoc);
export class AppPushContent extends AppPushContentDoc {}

@Schema({ _id: false })
export class SMSContentDoc {
  /**
   * 语言
   */
  @IsNotEmpty()
  @IsString()
  @Prop()
  languageCode!: string;

  /**
   * 短信内容
   */
  @IsNotEmpty()
  @IsString()
  @Prop()
  content!: string;

  /**
   * 短信签名
   */
  @IsNotEmpty()
  @IsString()
  @Prop()
  signature!: string;

  /**
   * 短信模板ID
   */
  @IsOptional()
  @IsString()
  @Prop()
  templateId?: string;

  /**
   * 模板变量
   */
  @IsOptional()
  @IsJSON()
  @Prop()
  variables?: string;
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
export class EmailContentDoc {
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
  @IsOptional()
  @IsString()
  @Prop()
  subject?: string;

  /**
   * 纯文本内容
   */
  @IsOptional()
  @IsString()
  @Prop()
  textBody?: string;

  /**
   * HTML内容
   */
  @IsOptional()
  @IsString()
  @Prop()
  htmlBody?: string;

  /**
   * 附件
   */
  @IsOptional()
  @IsArray()
  @Prop({ type: [EmailAttachment], default: [] })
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
export const EmailContentSchema = SchemaFactory.createForClass(EmailContentDoc);
export class EmailContent extends EmailContentDoc {}

@Schema({ _id: false })
export class InboxContentDoc {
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
  @IsOptional()
  @IsString()
  @Prop()
  title?: string;

  /**
   * 内容
   */
  @IsNotEmpty()
  @IsString()
  @Prop()
  content!: string;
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
  @IsEnum(MessagePushActionEnum)
  @ApiProperty({
    enum: MessagePushActionEnum,
    enumName: 'MessagePushActionEnum',
  })
  @Prop()
  action?: MessagePushActionEnum;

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
export const InboxContentSchema = SchemaFactory.createForClass(InboxContentDoc);
export class InboxContent extends InboxContentDoc {}

@Schema({ _id: false })
export class MessageContentDoc {
  @IsOptional()
  @IsArray()
  @Prop({ type: [AppPushContent], default: [] })
  appPush?: AppPushContent[];

  @IsOptional()
  @IsArray()
  @Prop({ type: [InboxContent], default: [] })
  inbox?: InboxContent[];

  @IsOptional()
  @IsArray()
  @Prop({ type: [SMSContent], default: [] })
  sms?: SMSContent[];

  @IsOptional()
  @IsArray()
  @Prop({ type: [SMSContent], default: [] })
  mktSMS?: SMSContent[];

  @IsOptional()
  @IsArray()
  @Prop({ type: [EmailContent], default: [] })
  email?: EmailContent[];

  @IsOptional()
  @IsArray()
  @Prop({ type: [EmailContent], default: [] })
  mktEmail?: EmailContent[];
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
  @Prop({ type: [String], default: [] })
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
  @Prop({ type: [String], default: [] })
  userIds?: string[];

  /**
   * 用户组ID
   */
  @IsOptional()
  @IsArray()
  @Prop({ type: [String], default: [] })
  groupIds?: string[];

  /**
   * 用户标签
   */
  @IsOptional()
  @IsArray()
  @Prop({ type: [String], default: [] })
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

@Schema({ collection: 'push_messages' })
export class MessageDoc extends MongoBaseDoc {
  /**
   * 所属项目的ID
   */
  @IsNotEmpty()
  @IsMongoId()
  @Prop()
  projectId!: string;

  /**
   * 消息类型
   */
  @IsNotEmpty()
  @IsEnum(MessageType)
  @ApiProperty({ enum: MessageType, enumName: 'MessageType' })
  @Prop()
  type!: MessageType;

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
   * 发送状态
   */
  @IsNotEmpty()
  @IsEnum(MessageStatus)
  @ApiProperty({ enum: MessageStatus, enumName: 'MessageStatus' })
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

  // 用户选择条件，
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
