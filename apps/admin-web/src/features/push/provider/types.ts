import { PushProject } from '../project';

export type ProviderStatus = 'ACTIVE' | 'INACTIVE' | 'ERROR';
export type ProviderType = 'JIGUANG' | 'UMENG' | 'HUOSHAN';
export type Environment = 'DEVELOPMENT' | 'PRODUCTION';
export type QuotaReset = 'DAILY' | 'MONTHLY' | 'NEVER';
export type VendorChannelConfigStatus = 'ACTIVE' | 'INACTIVE' | 'ERROR';
export type ProviderAuth = {
  appKey?: string;
  appSecret?: string;
  appId?: string;
  masterSecret?: string;
  accessKeyId?: string;
  accessKeySecret?: string;
  serverKey?: string;
  certificates?: Array<CertificateDoc>;
  extra?: string;
};
export type CertificateDoc = {
  environment?: Environment;
  type: string;
  content: string;
  password?: string;
};
export type IOSPushConfig = {
  environment: Environment;
  bundleId: string;
  apnsCertificate?: string;
  certificatePassword?: string;
};
export type VendorChannelConfig = {
  status?: VendorChannelConfigStatus;
  appName: string;
  enabled: boolean;
  priority?: number;
  appId?: string;
  appKey?: string;
  appSecret?: string;
  masterSecret?: string;
  settings?: string;
  statusMessage?: string;
};

export type FCMConfig = {
  enabled: boolean;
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
  packageName: string;
  vendors?: AndroidPushConfigVendor;
};
export type HarmonyPushConfig = {
  packageName: string;
};
export type AppPushChannelStrategy = {
  defaultPriority?: number;
  timeToLive?: number;
  maxCacheSize?: number;
};
export type AppPushChannelConfig = {
  enable: boolean;
  ios?: IOSPushConfig;
  android?: AndroidPushConfig;
  harmony?: HarmonyPushConfig;
  strategy?: AppPushChannelStrategy;
};
export type SMSChannelSignature = {
  default?: string;
  verify?: string;
  notice?: string;
  marketing?: string;
};
export type SMSChannelLimits = {
  maxLength?: number;
  dailyLimit?: number;
  rateLimitPerMinute?: number;
};
export type SMSChannelConfig = {
  enabled: boolean;
  signatures?: Array<SMSChannelSignature>;
  limits?: SMSChannelLimits;
  region?: string;
};
export type EmailChannelSmtp = {
  host: string;
  port: number;
  secure: boolean;
  username?: string;
  password?: string;
};
export type EmailChannelSender = {
  email: string;
  name?: string;
};
export type EmailChannelLimits = {
  maxAttachmentSize?: number;
  dailyLimit?: number;
  maxRecipients?: number;
};
export type EmailChannelConfig = {
  enabled: boolean;
  smtp?: EmailChannelSmtp;
  sender?: EmailChannelSender;
  templates?: string;
  limits?: EmailChannelLimits;
};
export type InboxChannelConfig = {
  enabled: boolean;
  defaultIcon?: string;
  defaultAction?: string;
  maxRetention?: number;
  badgeEnabled?: boolean;
};
export type ChannelConfig = {
  appPush?: AppPushChannelConfig;
  sms?: SMSChannelConfig;
  email?: EmailChannelConfig;
  inbox?: InboxChannelConfig;
};
export type ProviderContact = {
  name?: string;
  phone?: string;
  email?: string;
  website?: string;
  notes?: string;
};
export type ProviderQuota = {
  reset: QuotaReset;
  limit: number;
  used: number;
};
export type ProviderQuotas = {
  appPush?: ProviderQuota;
  sms?: ProviderQuota;
  email?: ProviderQuota;
  inbox?: ProviderQuota;
};
export type Provider = {
  type: ProviderType;
  status: ProviderStatus;
  project: PushProject;
  name: string;
  code: string;
  auth: ProviderAuth;
  channelConfig?: ChannelConfig;
  extras?: string;
  contact?: ProviderContact;
  quotas?: ProviderQuotas;
  id: string;
  createAt?: Date;
  updateAt?: Date;
  createBy?: string;
  updateBy?: string;
  deleteAt?: Date;
  deleteBy?: string;
};
export interface ListProviderQuery {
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
  status: ProviderStatus;
  projectId: string;
  name: string;
  code: string;
  auth: ProviderAuth;
  channelConfig?: ChannelConfig;
  extras?: string;
  contact?: ProviderContact;
  quotas?: ProviderQuotas;
};

export type UpdateProviderDto = {
  type?: ProviderType;
  status?: ProviderStatus;
  projectId?: string;
  name?: string;
  code?: string;
  auth?: ProviderAuth;
  channelConfig?: ChannelConfig;
  extras?: string;
  contact?: ProviderContact;
  quotas?: ProviderQuotas;
};
