import { channelTypeOptions } from "../message";

import type { ChannelType, DeliveryRecord, DeliveryRecordStatus } from "./type";
import type { DeliveryRecord as BaseDeliveryRecord } from "@haivivi/push-sdk-ts-fetch";

export function toDeliveryRecord(
  deliveryRecord: BaseDeliveryRecord,
): DeliveryRecord {
  return {
    channelType: deliveryRecord.channelType,
    status: deliveryRecord.status,
    id: deliveryRecord.id,
    createAt: deliveryRecord.createAt,
    updateAt: deliveryRecord.updateAt,
    createBy: deliveryRecord.createBy,
    updateBy: deliveryRecord.updateBy,
    deleteAt: deliveryRecord.deleteAt,
    deleteBy: deliveryRecord.deleteBy,
    project: deliveryRecord.project,
    message: deliveryRecord.message,
    recipient: deliveryRecord.recipient,
    provider: deliveryRecord.provider,
    userId: deliveryRecord.userId,
    providerMsgId: deliveryRecord.providerMsgId,
    errorCode: deliveryRecord.errorCode,
    errorMessage: deliveryRecord.errorMessage,
    sendAt: deliveryRecord.sendAt,
    deliveredAt: deliveryRecord.deliveredAt,
    readAt: deliveryRecord.readAt,
    retryCount: deliveryRecord.retryCount,
    retryAt: deliveryRecord.retryAt,
    jobId: deliveryRecord.jobId,
  };
}

// 渠道类型文本转换
export const toChannelTypeText = (channelType: ChannelType) => {
  return (
    channelTypeOptions.find((option) => option.value === channelType)?.text ||
    "--"
  );
};

export const deliveryRecordStatusOptions = [
  { value: "PENDING", text: "待发送" },
  { value: "SENDING", text: "发送中" },
  { value: "SENT", text: "已发送" },
  { value: "DELIVERED", text: "已送达" },
  { value: "READ", text: "已读取" },
  { value: "FAILED", text: "发送失败" },
  { value: "REVOKED", text: "已撤回" },
  { value: "EXPIRED", text: "已过期" },
];

// 状态文本转换
export const toDeliveryRecordStatusText = (status: DeliveryRecordStatus) => {
  return (
    deliveryRecordStatusOptions.find((item) => item.value === status)?.text ||
    "--"
  );
};
