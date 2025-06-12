import { PushProject } from '../project';
import { ChannelType } from '../provider';
import { SMSTemplate } from '../sms-template';

export type MessageStatus = 'DRAFT' | 'PENDING' | 'SENDING' | 'SENT' | 'FAILED' | 'REVOKED' | 'EXPIRED' | 'DELETED';
export type MessagePushActionEnum = 'URL' | 'INTERNAL_ACTION';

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

export type MessageStatusSummary = {
  recipientCount: number;
  sentCount: number;
  deliveredCount: number;
  readCount: number;
  failedCount: number;
};

export type EmailType = 'NODEMAILER' | 'POSTMARK';

type MessageChannelConfigBase = {
  channelType: ChannelType;
};

type SmsMsgChannelConfig = MessageChannelConfigBase & {
  smsTemplateId: string;
  signature: string;
};

type MktSmsMsgChannelConfig = SmsMsgChannelConfig;

type EmailMsgChannelConfig = MessageChannelConfigBase & {
  emailType: EmailType;
};

type MktEmailMsgChannelConfig = EmailMsgChannelConfig;

type MessageChannelConfig =
  | SmsMsgChannelConfig
  | MktSmsMsgChannelConfig
  | EmailMsgChannelConfig
  | MktEmailMsgChannelConfig;

export interface Message {
  messageStatus: MessageStatus;
  project: PushProject;
  title: string;
  channelConfig: MessageChannelConfig[];
  tags?: string[];
  statusSummary?: MessageStatusSummary;
  scheduledAt?: Date;
  expiresAt?: Date;
  recipient?: string[];
  jobId?: string;
  id: string;
  createAt?: Date;
  updateAt?: Date;
  createBy?: string;
  updateBy?: string;
  deleteAt?: Date;
  deleteBy?: string;
}

export interface ListMessageQuery {
  count?: boolean;
  limit?: number;
  offset?: number;
  sort?: 'createAt' | '-createAt' | 'updateAt' | '-updateAt';
  channelTypes?: ChannelType[];
  createAt_gt?: Date;
  createAt_gte?: Date;
  createAt_lt?: Date;
  createAt_lte?: Date;
  deleteAt_gt?: Date;
  deleteAt_gte?: Date;
  deleteAt_lt?: Date;
  deleteAt_lte?: Date;
  expiresAt_gt?: Date;
  expiresAt_gte?: Date;
  expiresAt_lt?: Date;
  expiresAt_lte?: Date;
  id?: string[];
  messageStatus?: MessageStatus[];
  onlyDeleted?: boolean;
  projectId?: string;
  scheduledAt_gt?: Date;
  scheduledAt_gte?: Date;
  scheduledAt_lt?: Date;
  scheduledAt_lte?: Date;
  tags?: string[];
  title?: string;
  updateAt_gt?: Date;
  updateAt_gte?: Date;
  updateAt_lt?: Date;
  updateAt_lte?: Date;
  withDeleted?: boolean;
}

export type CreateMessageDto = {
  projectId: string;
  title: string;
  tags?: string[];
  recipient?: string[];
  channelConfig: MessageChannelConfig[];
  expiresAt: Date;
  scheduledAt?: Date;
  publish: boolean;
};

export type UpdateMessageDto = Partial<CreateMessageDto>;
