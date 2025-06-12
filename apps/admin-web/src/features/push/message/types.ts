import { PushProject } from '../project';
import { ChannelType } from '../provider';
import { SMSTemplate } from '../sms-template';

export type MessageStatus = 'DRAFT' | 'PENDING' | 'SENDING' | 'SENT' | 'FAILED' | 'REVOKED' | 'EXPIRED' | 'DELETED';
export type MessagePushActionEnum = 'URL' | 'INTERNAL_ACTION';
export type EmailType = 'NODEMAILER' | 'POSTMARK';
export type SchemaMixed = {
  [key: string]: unknown;
};

export type AppPushContentAction = {
  type: MessagePushActionEnum;
  value: string;
};

export type AppPushContentLanguageItem = {
  action?: AppPushContentAction;
  languageCode: string;
  title?: string;
  body: string;
  icon?: string;
  imageUrl?: string;
  sound?: string;
  badge?: number;
  displayType?: string;
  displayStyle?: string;
  extras?: string;
};
export type AppPushContent = {
  languageItems: Array<AppPushContentLanguageItem>;
};
export type InboxContentLanguageItem = {
  languageCode: string;
  title: string;
  content?: string;
  html?: string;
  markdown?: string;
  action?: AppPushContentAction;
  isPinned?: boolean;
  expireAfter?: number;
  extras?: string;
};
export type InboxContent = {
  languageItems: Array<InboxContentLanguageItem>;
};
export type EmailAttachment = {
  name: string;
  contentType: string;
  content: string;
};
export type EmailFrom = {
  email: string;
  name?: string;
};
export type EmailContentLanguageItem = {
  languageCode: string;
  subject: string;
  textBody: string;
  htmlBody: string;
  attachments?: Array<EmailAttachment>;
  from?: EmailFrom;
  replyTo?: string;
};
export type SMSContentLanguageItem = {
  languageCode: string;
  signature: string;
  template?: SMSTemplate;
  smsTemplateId?: string;
  variables?: string;
};
export type SMSContent = {
  languageItems: Array<SMSContentLanguageItem>;
};
export type EmailContent = {
  languageItems: Array<EmailContentLanguageItem>;
};
export type MessageContent = {
  appPush?: AppPushContent;
  inbox?: InboxContent;
  sms?: SMSContent;
  email?: EmailContent;
};
export type MessageStatusSummary = {
  recipientCount: number;
  sentCount: number;
  deliveredCount: number;
  readCount: number;
  failedCount: number;
};
export type LastActiveTime = {
  start?: Date;
  end?: Date;
};
export type RecipientFilter = {
  lastActiveTime?: LastActiveTime;
  platform?: Array<string>;
};
export type MessageRecipients = {
  userIds?: Array<string>;
  groupIds?: Array<string>;
  tags?: Array<string>;
  filter?: RecipientFilter;
};

export type SmsMsgChannelConfig = {
  channelType: ChannelType;
  smsTemplateId: string;
  signature: string;
};

export type MktSmsMsgChannelConfig = {
  channelType: ChannelType;
  smsTemplateId: string;
  signature: string;
};

export type EmailMsgChannelConfig = {
  channelType: ChannelType;
  emailType: EmailType;
  content: string;
};

export type MktEmailMsgChannelConfig = {
  channelType: ChannelType;
  emailType: EmailType;
  content: string;
};

export interface Message {
  messageStatus: MessageStatus;
  project: PushProject;
  title: string;
  tags?: Array<string>;
  statusSummary?: MessageStatusSummary;
  scheduledAt?: Date;
  expiresAt?: Date;
  recipient?: Array<string>;
  channelConfig?: Array<{ [key: string]: unknown }>;
  id: string;
  createAt?: Date;
  updateAt?: Date;
  createBy?: string;
  updateBy?: string;
  deleteAt?: Date;
  deleteBy?: string;
}

export interface ListMessageQuery {
  id?: Array<string>;
  onlyDeleted?: boolean;
  projectId?: string;
  status?: Array<MessageStatus>;
  title?: string;
  withDeleted?: boolean;
  tags?: Array<string>;
  limit?: number;
  offset?: number;
  sort?:
    | 'createAt'
    | '-createAt'
    | 'updateAt'
    | '-updateAt'
    | 'scheduledAt'
    | '-scheduledAt'
    | 'expiresAt'
    | '-expiresAt';
  createAt_gt?: string;
  createAt_gte?: string;
  createAt_lt?: string;
  createAt_lte?: string;
  updateAt_gt?: string;
  updateAt_gte?: string;
  updateAt_lt?: string;
  updateAt_lte?: string;
  deleteAt_gt?: string;
  deleteAt_gte?: string;
  deleteAt_lt?: string;
  deleteAt_lte?: string;
  expiresAt_gt?: string;
  expiresAt_gte?: string;
  expiresAt_lt?: string;
  expiresAt_lte?: string;
  scheduledAt_gt?: string;
  scheduledAt_gte?: string;
  scheduledAt_lt?: string;
  scheduledAt_lte?: string;
}

export type CreateMessageDto = {
  projectId: string;
  title: string;
  tags?: Array<string>;
  recipient?: Array<string>;
  channelConfig: Array<SmsMsgChannelConfig | MktSmsMsgChannelConfig | EmailMsgChannelConfig | MktEmailMsgChannelConfig>;
  expiresAt: Date;
  scheduledAt?: Date;
  publish: boolean;
};

export type UpdateMessageDto = {
  projectId?: string;
  channelConfig: Array<SchemaMixed>;
  publish: boolean;
  tags?: Array<string>;
  recipient?: Array<string>;
  expiresAt: Date;
  scheduledAt?: Date;
  title: string;
};
