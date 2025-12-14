import type { Character } from "@/features/character";
import type { ChatTopic } from "@/features/chat-topics";

import { PushProject } from "../project";

export type {
  CreateMessageDto,
  UpdateMessageDto,
} from "@haivivi/push-sdk-ts-fetch";

export type MessageDigitalContentType = "CHARACTOR" | "CHAT_TOPIC";

export interface MessageDigitalContent {
  type: MessageDigitalContentType;
  resource: string;
}

export type ChannelType =
  | "SMS"
  | "MKTSMS"
  | "EMAIL"
  | "MKTEMAIL"
  | "APPPUSH"
  | "INBOX";

export type AppActionType = "url" | "internal";

export type MessageStatus =
  | "DRAFT"
  | "PENDING"
  | "SENDING"
  | "SENT"
  | "FAILED"
  | "REVOKED"
  | "EXPIRED"
  | "DELETED";

export type ListMessagesQuery = {
  limit?: number;
  offset?: number;
  projectId?: string;
  sort?:
    | "createAt"
    | "-createAt"
    | "updateAt"
    | "-updateAt"
    | "scheduledAt"
    | "-scheduledAt"
    | "expiresAt"
    | "-expiresAt";
  createAt_gt?: Date;
  createAt_gte?: Date;
  createAt_lt?: Date;
  createAt_lte?: Date;
  messageStatus?: MessageStatus[];
  tags?: string[];
  title?: string;
  title_like?: string;
};

export interface SmsMsgChannelConfig {
  channelType: ChannelType;
  language: string;
  smsTemplateId: string;
  signatureId: string;
}

export interface MktSmsMsgChannelConfig {
  channelType: ChannelType;
  language: string;
  smsTemplateId: string;
  signatureId: string;
}

export interface EmailAttachment {
  filename: string;
  href: string;
  contentType?: string;
  size?: number;
}

export interface StatusSummary {
  recipientCount: number;
  sentCount: number;
  deliveredCount: number;
  readCount: number;
  failedCount: number;
}

export interface EmailMsgChannelConfig {
  channelType: ChannelType;
  language: string;
  title: string;
  content: string;
  attachments?: Array<EmailAttachment>;
  fromName?: string;
  replyTo?: string;
}

export interface MktEmailMsgChannelConfig {
  channelType: ChannelType;
  language: string;
  title: string;
  content: string;
  attachments?: Array<EmailAttachment>;
  fromName?: string;
  replyTo?: string;
}

export interface AppMsgChannelConfig {
  channelType: ChannelType;
  language: string;
  action?: AppActionType;
  title: string;
  content: string;
  badge?: number;
  actionContent?: string;
}

export interface InboxMsgChannelConfig {
  channelType: ChannelType;
  language: string;
  action?: AppActionType;
  title: string;
  content?: string;
  html?: string;
  markdown?: string;
  actionContent?: string;
}

export interface Message {
  channelConfig: Array<
    | SmsMsgChannelConfig
    | MktSmsMsgChannelConfig
    | EmailMsgChannelConfig
    | MktEmailMsgChannelConfig
    | AppMsgChannelConfig
    | InboxMsgChannelConfig
  >;
  messageStatus: MessageStatus;
  id: string;
  createAt?: Date;
  updateAt?: Date;
  createBy?: string;
  updateBy?: string;
  deleteAt?: Date;
  deleteBy?: string;
  project: PushProject;
  title: string;
  tags?: Array<string>;
  digitalContents?: Array<MessageDigitalContent>;
  recipient?: Array<string>;
  statusSummary?: StatusSummary;
  expiresAt?: Date;
  scheduledAt?: Date;
  jobId?: string;
}

export interface DigitalContentInfo extends MessageDigitalContent {
  character?: Character;
  chatTopic?: ChatTopic;
}

export interface MessageWithExpandInfo extends Message {
  digitalContentInfos: DigitalContentInfo[];
}
