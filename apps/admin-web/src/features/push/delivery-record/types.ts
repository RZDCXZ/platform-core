import {
  AppPushContentLanguageItem,
  EmailContentLanguageItem,
  InboxContentLanguageItem,
  SMSContentLanguageItem,
} from '../message/types';
import { PushProject } from '../project';

export type MessageChannel = 'APP_PUSH' | 'SMS' | 'EMAIL' | 'INBOX' | 'MKTSMS' | 'MKTEMAIL';
export type DeliveryStatus = 'PENDING' | 'SENDING' | 'SENT' | 'DELIVERED' | 'READ' | 'FAILED' | 'RECALLED' | 'EXPIRED';

export type DeliveryRecordAppPushContent = {} & AppPushContentLanguageItem;

export type DeliveryRecordInboxContent = {} & InboxContentLanguageItem;

export type DeliveryRecordSMSContent = {} & SMSContentLanguageItem;

export type DeliveryRecordEmailContent = {} & EmailContentLanguageItem;

export type DeliveryRecordContent = {
  appPush?: DeliveryRecordAppPushContent;
  inbox?: DeliveryRecordInboxContent;
  sms?: DeliveryRecordSMSContent;
  email?: EmailContentLanguageItem;
};

export interface PushDeliveryRecord {
  id?: string;
  messageId: string;
  // project: PushProject;
  userId: string;
  recipientId: string;
  channel?: MessageChannel;
  channelId?: string;
  language: string;
  // contents?: DeliveryRecordContent;
  providerId: string;
  status: 'PENDING';
  deviceId?: string;
  platform?: string;
  providerMsgId?: string;
  errorCode?: string;
  errorMessage?: string;
  sendAt?: Date;
  deliveredAt?: Date;
  readAt?: Date;
  retryCount?: number;
  retryAt?: Date;
  extras?: string;
  createdAt: Date;
  updatedAt: Date;
  createby: string;
  updateBy: string;
}

export interface ListDeliveryRecordQuery {
  id?: string;
  messageId?: string;
  projectId?: string;
  project?: PushProject;
  userId?: string;
  recipientId?: string;
  channelId?: MessageChannel;
  contents?: DeliveryRecordContent;
  providerId?: string;
  status?: DeliveryStatus;
  deviceId?: string;
  // platform?: string;
  providerMsgId?: string;
  sendAt?: Date;
  deliveredAt?: Date;
  readAt?: Date;
  // retryCount?: number;
  // retryAt?: Date;
  // extras?: string;
  createdAt?: Date;
  updatedAt?: Date;
  createAt_gt?: string;
  createAt_gte?: string;
  createAt_lte?: string;
  createAt_lt?: string;
  sendAt_gte?: string;
  sendAt_lte?: string;
  deliveredAt_gte?: string;
  deliveredAt_lte?: string;
  deliveredAt_gt?: string;
  deliveredAt_lt?: string;
  readAt_gte?: string;
  readAt_lte?: string;
  updateAt_gte?: string;
  updateAt_lte?: string;
  limit?: number;
  offset?: number;
  sort?:
    | 'createdAt'
    | '-createdAt'
    | 'updatedAt'
    | '-updatedAt'
    | 'sendAt'
    | '-sendAt'
    | 'readAt'
    | '-readAt'
    | 'deliveredAt'
    | '-deliveredAt'
    | 'retryAt'
    | '-retryAt';
}

export interface CreateDeliveryRecordDto {
  messageId?: string;
  projectId?: string;
  userId?: string;
  recipientId?: string;
  channel?: MessageChannel;
  language: string;
  contents?: DeliveryRecordContent;
  providerId?: string;
  status?: DeliveryStatus;
  deviceId?: string;
  platform?: string;
  providerMsgId?: string;
  sendAt?: Date;
  deliveredAt?: Date;
  readAt?: Date;
  retryCount?: number;
  errorCode?: string;
  retryAt?: Date;
  extras?: string;
  createdAt?: Date;
  updatedAt?: Date;
  createdBy?: string;
  updatedBy?: string;
  channelId?: string;
}
