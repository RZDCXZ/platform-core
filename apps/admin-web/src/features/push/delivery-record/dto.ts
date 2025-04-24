import type { DeliveryRecord as BaseDeliveryRecord } from '@haivivi/push-sdk-ts-fetch';

import { DeliveryStatus, PushDeliveryRecord } from './types';

export function toDeliveryRecord(deliveryRecord: BaseDeliveryRecord): PushDeliveryRecord {
  return {
    id: deliveryRecord.id,
    projectId: deliveryRecord.projectId,
    messageId: deliveryRecord.messageId,
    userId: deliveryRecord.userId,
    channel: deliveryRecord.channel,
    language: deliveryRecord.language,
    // contents: deliveryRecord.contents,
    providerId: deliveryRecord.providerId,
    status: deliveryRecord.status,
    deviceId: deliveryRecord.deviceId,
    platform: deliveryRecord.platform,
    providerMsgId: deliveryRecord.providerMsgId,
    errorCode: deliveryRecord.errorCode,
    errorMessage: deliveryRecord.errorMessage,
    sendAt: deliveryRecord.sendAt,
    deliveredAt: deliveryRecord.deliveredAt,
    readAt: deliveryRecord.readAt,
    retryCount: deliveryRecord.retryCount,
    extras: deliveryRecord.extras,
    createdAt: deliveryRecord.createAt,
    updatedAt: deliveryRecord.updateAt,
    recipientId: deliveryRecord.recipientId,
    createby: deliveryRecord.createBy,
    updateBy: deliveryRecord.updateBy,
  };
}
export const pushDeliveryRecordStatusUiList = [
  { value: 'PENDING', text: '待发送' },
  { value: 'SENDING', text: '发送中' },
  { value: 'SENT', text: '已发送' },
  { value: 'DELIVERED', text: '已送达' },
  { value: 'READ', text: '已读取' },
  { value: 'FAILED', text: '发送失败' },
  { value: 'RECALLED', text: '已撤回' },
  { value: 'EXPIRED', text: '已过期' },
];
export const toDeliverfyRecordsStatusText = (status: DeliveryStatus) =>
  pushDeliveryRecordStatusUiList.find((item) => item.value === status)?.text;
