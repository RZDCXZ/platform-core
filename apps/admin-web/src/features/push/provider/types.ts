import { PushProject } from '../project';

export type VendorChannelConfigStatus = 'ACTIVE' | 'INACTIVE' | 'ERROR';
export type ProviderType = 'HUOSHANYUN' | 'ALIYUN' | 'NODEMAILER' | 'POSTMARK' | 'JIGUANG';
export type ProviderStatus = 'ENABLED' | 'DISABLED' | 'ERROR';
export type ChannelType = 'SMS' | 'MKTSMS' | 'EMAIL' | 'MKTEMAIL' | 'APPPUSH';
export type ResetPeriod = 'DAY' | 'MONTH' | 'NEVER';

export type IOSPushConfig = {
  environment?: string;
  bundleId?: string;
  apnsCertificate?: string;
  certificatePassword?: string;
};
export type VendorChannelConfig = {
  status?: VendorChannelConfigStatus;
  appName?: string;
  enabled?: boolean;
  priority?: number;
  appId?: string;
  appKey?: string;
  appSecret?: string;
  masterSecret?: string;
  settings?: string;
  statusMessage?: string;
};

export type FCMConfig = {
  enabled?: boolean;
  projectId?: string;
  applicationId?: string;
  apiKey?: string;
  messagingSenderId?: string;
};

export type AndroidPushConfigVendor = {
  xiaomi?: VendorChannelConfig;
  huawei?: VendorChannelConfig;
  oppo?: VendorChannelConfig;
  vivo?: VendorChannelConfig;
  meizu?: VendorChannelConfig;
  honor?: VendorChannelConfig;
  fcm?: FCMConfig;
};
export type AndroidPushConfig = {
  packageName?: string;
  vendors?: AndroidPushConfigVendor;
};
export type HarmonyPushConfig = {
  packageName?: string;
};
export type AppPushChannelStrategy = {
  defaultPriority?: number;
  timeToLive?: number;
  maxCacheSize?: number;
};
export type AppPushChannelConfig = {
  enable?: boolean;
  ios?: IOSPushConfig;
  android?: AndroidPushConfig;
  harmony?: HarmonyPushConfig;
  strategy?: AppPushChannelStrategy;
};

export type SMSChannelLimits = {
  maxLength?: number;
  dailyLimit?: number;
  rateLimitPerMinute?: number;
};
export type SMSChannelConfig = {
  reset: ResetPeriod;
  enabled?: boolean;
  signatures: Array<string>;
  limit: number;
  used?: number;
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
  reset: ResetPeriod;
  outbox: string;
  enabled: boolean;
  limit: number;
  used?: number;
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
  code: string;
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
  code?: string;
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
  code: string;
  channelConfig?: ChannelConfig;
  extras?: string;
  contact?: ProviderContact;
};

export type UpdateProviderDto = {
  type?: ProviderType;
  projectId?: string;
  name?: string;
  code?: string;
  channelConfig?: ChannelConfig;
  extras?: string;
  contact?: ProviderContact;
};
export type UpdateProviderStatusDto = {
  status?: ProviderStatus;
};
