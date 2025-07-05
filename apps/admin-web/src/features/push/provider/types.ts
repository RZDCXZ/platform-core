import { PushProject } from '../project';

export type ProviderType = 'HUOSHANYUN' | 'ALIYUN' | 'NODEMAILER' | 'POSTMARK' | 'JIGUANG';
export type ProviderStatus = 'ENABLED' | 'DISABLED' | 'ERROR';
export type ChannelType = 'SMS' | 'MKTSMS' | 'EMAIL' | 'MKTEMAIL' | 'APPPUSH' | 'INSITE';

export type IOSPushConfig = {
  enabled?: boolean;
};

export type AndroidPushConfig = {
  enabled?: boolean;
  vendors?: string[];
};

export type HarmonyPushConfig = {
  enabled?: boolean;
};

export type AppPushChannelConfig = {
  enabled?: boolean;
  ios?: IOSPushConfig;
  android?: AndroidPushConfig;
  harmony?: HarmonyPushConfig;
};

export type SMSChannelLimits = {
  maxLength?: number;
  dailyLimit?: number;
  rateLimitPerMinute?: number;
};
export type SMSChannelConfig = {
  enabled?: boolean;
  signatures: Array<string>;
};
export type EmailChannelSmtp = {
  host?: string;
  port?: number;
  secure?: boolean;
  username?: string;
  password?: string;
};
export type EmailChannelSender = {
  email?: string;
  name?: string;
};
export type EmailChannelLimits = {
  maxAttachmentSize?: number;
  dailyLimit?: number;
  maxRecipients?: number;
};
export type EmailChannelConfig = {
  outbox: string;
  enabled: boolean;
};
export type InboxChannelConfig = {
  enabled?: boolean;
  defaultIcon?: string;
  defaultAction?: string;
  maxRetention?: number;
  badgeEnabled?: boolean;
};
export type ProviderContact = {
  name?: string;
  phone?: string;
  email?: string;
  website?: string;
  notes?: string;
};

export type ChannelConfig = {
  appPush?: AppPushChannelConfig;
  sms?: SMSChannelConfig;
  marketSms?: SMSChannelConfig;
  email?: EmailChannelConfig;
  marketEmail?: EmailChannelConfig;
  inbox?: InboxChannelConfig;
};
export type Provider = {
  type: ProviderType;
  status?: ProviderStatus;
  project: PushProject;
  name: string;
  key: string;
  channelConfig?: ChannelConfig;
  extras?: string;
  contact?: ProviderContact;
  id: string;
  createAt?: Date;
  updateAt?: Date;
  createBy?: string;
  updateBy?: string;
  deleteAt?: Date;
  deleteBy?: string;
};
export interface ListProviderQuery {
  channelType?: Array<ChannelType>;
  key?: string;
  id?: Array<string>;
  name_like?: string;
  onlyDeleted?: boolean;
  projectId?: string;
  status?: ProviderStatus;
  type?: ProviderType;
  withDeleted?: boolean;
  limit?: number;
  offset?: number;
  sort?: 'createAt' | '-createAt' | 'updateAt' | '-updateAt';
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
}
export type CreateProviderDto = {
  type: ProviderType;
  status?: ProviderStatus;
  projectId: string;
  name: string;
  key: string;
  channelConfig?: ChannelConfig;
  extras?: string;
  contact?: ProviderContact;
};

export type UpdateProviderDto = {
  type?: ProviderType;
  projectId?: string;
  name?: string;
  key?: string;
  channelConfig?: ChannelConfig;
  extras?: string;
  contact?: ProviderContact;
};
export type UpdateProviderStatusDto = {
  status?: ProviderStatus;
};
