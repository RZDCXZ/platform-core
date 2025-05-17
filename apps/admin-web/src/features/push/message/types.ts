import { Channel } from '../channel';
import { PushProject } from '../project';
import { SMSTemplate } from '../sms-template';

export type MessageStatus = 'DRAFT' | 'PENDING' | 'SENDING' | 'SENT' | 'FAILED' | 'RECALLED' | 'EXPIRED';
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
export type AppPushContent = {
  channel: Channel;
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
  channel: Channel;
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
  variables?: string;
};
export type SMSContent = {
  channel: Channel;
  languageItems: Array<SMSContentLanguageItem>;
};
export type EmailContent = {
  channel: Channel;
  languageItems: Array<EmailContentLanguageItem>;
};
export type MessageContent = {
  appPush?: AppPushContent;
  inbox?: InboxContent;
  sms?: SMSContent;
  email?: EmailContent;
};
export type MessageStatusSummary = {
  total: number;
  sent: number;
  delivered: number;
  read: number;
  failed: number;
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
export interface Message {
  status: MessageStatus;
  project: PushProject;
  title: string;
  contents?: MessageContent;
  tags?: Array<string>;
  statusSummary?: MessageStatusSummary;
  scheduledAt?: Date;
  expiresAt?: Date;
  recipients?: MessageRecipients;
  extras?: string;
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
  title_like?: string;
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
  status: MessageStatus;
  projectId: string;
  title: string;
  contents?: MessageContent;
  tags?: Array<string>;
  statusSummary?: MessageStatusSummary;
  scheduledAt?: Date;
  expiresAt?: Date;
  recipients?: MessageRecipients;
  extras?: string;
  publish?: boolean;
};

export type UpdateMessageDto = {
  status?: MessageStatus;
  projectId?: string;
  title?: string;
  contents?: MessageContent;
  tags?: Array<string>;
  statusSummary?: MessageStatusSummary;
  scheduledAt?: Date;
  expiresAt?: Date;
  recipients?: MessageRecipients;
  extras?: string;
  publish?: boolean;
};
