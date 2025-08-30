export type ChannelType =
  | "SMS"
  | "MKTSMS"
  | "EMAIL"
  | "MKTEMAIL"
  | "APPPUSH"
  | "INSITE";

export interface ListDeliveryRecordQuery {
  count?: boolean;
  limit?: number;
  offset?: number;
  sort?:
    | "createAt"
    | "-createAt"
    | "updateAt"
    | "-updateAt"
    | "sendAt"
    | "-sendAt"
    | "deliveredAt"
    | "-deliveredAt"
    | "readAt"
    | "-readAt"
    | "retryAt"
    | "-retryAt"
    | "status"
    | "-status";
  channelType?: Array<ChannelType>;
  createAt_gt?: Date;
  createAt_gte?: Date;
  createAt_lt?: Date;
  createAt_lte?: Date;
  deleteAt_gt?: Date;
  deleteAt_gte?: Date;
  deleteAt_lt?: Date;
  deleteAt_lte?: Date;
  deliveredAt_gt?: Date;
  deliveredAt_gte?: Date;
  deliveredAt_lt?: Date;
  deliveredAt_lte?: Date;
  id?: Array<string>;
  messageId?: string;
  onlyDeleted?: boolean;
  projectId?: string;
  providerId?: string;
  providerMsgId?: string;
  readAt_gt?: Date;
  readAt_gte?: Date;
  readAt_lt?: Date;
  readAt_lte?: Date;
  recipientId?: string;
  retryAt_gt?: Date;
  retryAt_gte?: Date;
  retryAt_lt?: Date;
  retryAt_lte?: Date;
  sendAt_gt?: Date;
  sendAt_gte?: Date;
  sendAt_lt?: Date;
  sendAt_lte?: Date;
  status?: DeliveryRecordStatus[];
  updateAt_gt?: Date;
  updateAt_gte?: Date;
  updateAt_lt?: Date;
  updateAt_lte?: Date;
  userId?: string;
  withDeleted?: boolean;
  tags?: Array<string>;
  title_like?: string;
}

export type DeliveryRecordStatus =
  | "PENDING"
  | "SENDING"
  | "SENT"
  | "DELIVERED"
  | "READ"
  | "FAILED"
  | "REVOKED"
  | "EXPIRED";

export type ProjectStatus = "ENABLED" | "DISABLED";

export interface Project {
  status: ProjectStatus;
  id: string;
  createAt?: Date;
  updateAt?: Date;
  createBy?: string;
  updateBy?: string;
  deleteAt?: Date;
  deleteBy?: string;
  key: string;
  name: string;
  description?: string;
  icon?: string;
  bundleId?: string;
}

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

export type AppActionType = "url" | "internal";

export interface AppMsgChannelConfig {
  channelType: ChannelType;
  language: string;
  action?: AppActionType;
  title: string;
  content: string;
  badge?: number;
  actionContent?: string;
}

export interface InSiteMsgChannelConfig {
  channelType: ChannelType;
  language: string;
  action?: AppActionType;
  title: string;
  content?: string;
  html?: string;
  markdown?: string;
  actionContent?: string;
}

export type MessageStatus =
  | "DRAFT"
  | "PENDING"
  | "SENDING"
  | "SENT"
  | "FAILED"
  | "REVOKED"
  | "EXPIRED"
  | "DELETED";

export interface StatusSummary {
  recipientCount: number;
  sentCount: number;
  deliveredCount: number;
  readCount: number;
  failedCount: number;
}

export interface Message {
  channelConfig: Array<
    | SmsMsgChannelConfig
    | MktSmsMsgChannelConfig
    | EmailMsgChannelConfig
    | MktEmailMsgChannelConfig
    | AppMsgChannelConfig
    | InSiteMsgChannelConfig
  >;
  messageStatus: MessageStatus;
  id: string;
  createAt?: Date;
  updateAt?: Date;
  createBy?: string;
  updateBy?: string;
  deleteAt?: Date;
  deleteBy?: string;
  project: Project;
  title: string;
  tags?: Array<string>;
  recipient?: Array<string>;
  statusSummary?: StatusSummary;
  expiresAt?: Date;
  scheduledAt?: Date;
  jobId?: string;
}

export interface Recipient {
  phone?: string;
  id: string;
  createAt?: Date;
  updateAt?: Date;
  createBy?: string;
  updateBy?: string;
  deleteAt?: Date;
  deleteBy?: string;
  userId: string;
  project: Project;
  email?: string;
  lang?: Array<string>;
}

export interface DeliveryRecord {
  channelType: ChannelType;
  status: DeliveryRecordStatus;
  id: string;
  createAt?: Date;
  updateAt?: Date;
  createBy?: string;
  updateBy?: string;
  deleteAt?: Date;
  deleteBy?: string;
  project: Project;
  message: Message;
  recipient: Recipient;
  provider?: Provider;
  userId: string;
  providerMsgId?: string;
  errorCode?: string;
  errorMessage?: string;
  sendAt?: Date;
  deliveredAt?: Date;
  readAt?: Date;
  retryCount?: number;
  retryAt?: Date;
  jobId?: string;
}

export type ProviderType =
  | "HUOSHANYUN"
  | "ALIYUN"
  | "NODEMAILER"
  | "POSTMARK"
  | "JIGUANG";

export type ProviderStatus = "ENABLED" | "DISABLED" | "ERROR";

export interface IOSPushConfig {
  enabled?: boolean;
}

export interface AndroidPushConfig {
  enabled?: boolean;
  vendors?: Array<string>;
}

export interface HarmonyPushConfig {
  enabled?: boolean;
}

export interface AppPushChannelConfig {
  enabled?: boolean;
  ios?: IOSPushConfig;
  android?: AndroidPushConfig;
  harmony?: HarmonyPushConfig;
}

export interface SMSChannelConfig {
  enabled: boolean;
}

export interface EmailChannelConfig {
  outbox: string;
  enabled: boolean;
}

export interface InboxChannelConfig {
  enabled?: boolean;
  defaultIcon?: string;
  defaultAction?: string;
  maxRetention?: number;
  badgeEnabled?: boolean;
}

export interface ChannelConfig {
  appPush?: AppPushChannelConfig;
  sms?: SMSChannelConfig;
  marketSms?: SMSChannelConfig;
  email?: EmailChannelConfig;
  marketEmail?: EmailChannelConfig;
  inbox?: InboxChannelConfig;
}

export interface ProviderContact {
  name?: string;
  phone?: string;
  email?: string;
  website?: string;
  notes?: string;
}

export interface Provider {
  type: ProviderType;
  status?: ProviderStatus;
  id: string;
  createAt?: Date;
  updateAt?: Date;
  createBy?: string;
  updateBy?: string;
  deleteAt?: Date;
  deleteBy?: string;
  project: Project;
  name: string;
  key: string;
  channelConfig?: ChannelConfig;
  extras?: string;
  contact?: ProviderContact;
}
