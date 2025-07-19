import { PushProject } from '../project';
import { ChannelType } from '../provider';
import { SMSTemplate } from '../sms-template';

export type MessageStatus = 'DRAFT' | 'PENDING' | 'SENDING' | 'SENT' | 'FAILED' | 'REVOKED' | 'EXPIRED' | 'DELETED';
export type MessagePushActionEnum = 'url' | 'internal';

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
  filename: string;
  href: string;
  contentType?: string;
  size?: number;
};
export type EmailFrom = {
  name?: string;
  address: string;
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

export type MessageChannelConfigBase = {
  channelType: ChannelType;

  language: string;
};

export type SmsMsgChannelConfig = MessageChannelConfigBase & {
  smsTemplateId: string;
  signatureId: string;
};

export type MktSmsMsgChannelConfig = SmsMsgChannelConfig;

export type EmailMsgChannelConfig = MessageChannelConfigBase & {
  title: string;
  content: string;
  attachments?: EmailAttachment[];
  fromName?: string;
  replyTo?: string;
};

export type MktEmailMsgChannelConfig = EmailMsgChannelConfig;

export type AppMsgChannelConfig = MessageChannelConfigBase & {
  title: string;
  content: string;
  badge?: number;
  action?: MessagePushActionEnum;
  actionContent?: string;
};

export type InSiteMsgChannelConfig = MessageChannelConfigBase & {
  title: string;
  content?: string;
  html?: string;
  markdown?: string;
  action?: MessagePushActionEnum;
  actionContent?: string;
};

export type MessageChannelConfig =
  | SmsMsgChannelConfig
  | MktSmsMsgChannelConfig
  | EmailMsgChannelConfig
  | MktEmailMsgChannelConfig
  | AppMsgChannelConfig
  | InSiteMsgChannelConfig;

export type ChannelLanguageSelection = {
  channelType: ChannelType;
  language: string;
};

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
  sort?:
    | 'createAt'
    | '-createAt'
    | 'updateAt'
    | '-updateAt'
    | 'scheduledAt'
    | '-scheduledAt'
    | 'expiresAt'
    | '-expiresAt';
  channelTypes?: ChannelType[];
  createAt_gt?: string;
  createAt_gte?: string;
  createAt_lt?: string;
  createAt_lte?: string;
  deleteAt_gt?: string;
  deleteAt_gte?: string;
  deleteAt_lt?: string;
  deleteAt_lte?: string;
  expiresAt_gt?: string;
  expiresAt_gte?: string;
  expiresAt_lt?: string;
  expiresAt_lte?: string;
  id?: string[];
  messageStatus?: MessageStatus[];
  onlyDeleted?: boolean;
  projectId?: string;
  scheduledAt_gt?: string;
  scheduledAt_gte?: string;
  scheduledAt_lt?: string;
  scheduledAt_lte?: string;
  tags?: string[];
  title?: string;
  updateAt_gt?: string;
  updateAt_gte?: string;
  updateAt_lt?: string;
  updateAt_lte?: string;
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
