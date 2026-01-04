import type { DeliveryRecord as BaseDeliveryRecord } from "@haivivi/push-sdk-ts-fetch";

import { DeliveryRecordStatus, PushDeliveryRecord } from "./types";

export function toDeliveryRecord(deliveryRecord: BaseDeliveryRecord): PushDeliveryRecord {
  return {
    id: deliveryRecord.id,
    project: deliveryRecord.project,
    message: deliveryRecord.message,
    channelType: deliveryRecord.channelType,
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
    createAt: deliveryRecord.createAt,
    updateAt: deliveryRecord.updateAt,
    createBy: deliveryRecord.createBy,
    updateBy: deliveryRecord.updateBy,
    deleteAt: deliveryRecord.deleteAt,
    deleteBy: deliveryRecord.deleteBy,
    status: deliveryRecord.status,
  };
}
export const pushDeliveryRecordStatusUiList = [
  { value: "PENDING", text: "待发送" },
  { value: "SENDING", text: "发送中" },
  { value: "SENT", text: "已发送" },
  { value: "DELIVERED", text: "已送达" },
  { value: "READ", text: "已读取" },
  { value: "FAILED", text: "发送失败" },
  { value: "REVOKED", text: "已撤回" },
  { value: "EXPIRED", text: "已过期" },
];
export const toDeliverfyRecordsStatusText = (status: DeliveryRecordStatus) =>
  pushDeliveryRecordStatusUiList.find((item) => item.value === status)?.text;
