import { Project } from "@haivivi/push-sdk-ts-fetch";

import { Message } from "../message/types";
import { ChannelType, Provider } from "../provider";
import { Recipient } from "../recipient";

export type MessageChannel = "APP_PUSH" | "SMS" | "EMAIL" | "INBOX" | "MKTSMS" | "MKTEMAIL";
export type DeliveryRecordStatus =
  | "PENDING"
  | "SENDING"
  | "SENT"
  | "DELIVERED"
  | "READ"
  | "FAILED"
  | "REVOKED"
  | "EXPIRED";

export interface PushDeliveryRecord {
  status: DeliveryRecordStatus;
  project: Project;
  message: Message;
  channelType: ChannelType;
  recipient: Recipient;
  provider: Provider;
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
  id: string;
  createAt?: Date;
  updateAt?: Date;
  createBy?: string;
  updateBy?: string;
  deleteAt?: Date;
  deleteBy?: string;
}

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
    | "-retryAt";
  createAt_gt?: string;
  createAt_gte?: string;
  createAt_lt?: string;
  createAt_lte?: string;
  deleteAt_gt?: string;
  deleteAt_gte?: string;
  deleteAt_lt?: string;
  deleteAt_lte?: string;
  deliveredAt?: string;
  deliveredAt_gt?: string;
  deliveredAt_gte?: string;
  deliveredAt_lt?: string;
  deliveredAt_lte?: string;
  id?: Array<string>;
  messageId?: string;
  channelType?: ChannelType;
  onlyDeleted?: boolean;
  projectId?: string;
  providerId?: string;
  readAt?: string;
  readAt_gt?: string;
  readAt_gte?: string;
  readAt_lt?: string;
  readAt_lte?: string;
  recipientId?: string;
  retryAt?: string;
  retryAt_gt?: string;
  retryAt_gte?: string;
  retryAt_lt?: string;
  retryAt_lte?: string;
  retryCount?: number;
  sendAt?: string;
  sendAt_gt?: string;
  sendAt_gte?: string;
  sendAt_lt?: string;
  sendAt_lte?: string;
  status?: Array<DeliveryRecordStatus>;
  updateAt_gt?: string;
  updateAt_gte?: string;
  updateAt_lt?: string;
  updateAt_lte?: string;
  userId?: string;
  withDeleted?: boolean;
}

export interface CreateDeliveryRecordDto {
  status: DeliveryRecordStatus;
  projectId: string;
  messageId: string;
  recipientId: string;
  providerId: string;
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
  channelType: ChannelType;
}
