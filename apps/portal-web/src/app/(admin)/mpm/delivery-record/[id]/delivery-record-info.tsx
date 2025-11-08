"use client";

import { getFormattedPhoneNumber } from "@repo/ts-utils/phone";
import { ymdhms } from "@repo/ts-utils/time";

import { Description, DescriptionItem } from "@/components/description";
import {
  DeliveryRecord,
  toDeliveryRecordStatusText,
} from "@/features/push/delivery-record";
import { toChannelTypeText } from "@/features/push/message";

interface DeliveryRecordInfoProps {
  deliveryRecord: DeliveryRecord;
}

export function DeliveryRecordInfo({
  deliveryRecord,
}: DeliveryRecordInfoProps) {
  const originPhone = deliveryRecord.recipient.phone;
  const formatPhone = getFormattedPhoneNumber({
    dialingPrefix: originPhone?.split(" ")?.[0],
    phone: originPhone?.split(" ")?.[1],
  });

  return (
    <div className="border-border-table w-1/3 overflow-y-auto border-r-[0.5px]">
      <Description className="space-y-6 p-5">
        <DescriptionItem label="消息标题">
          {deliveryRecord.message.title}
        </DescriptionItem>
        <DescriptionItem label="渠道类型">
          {toChannelTypeText(deliveryRecord.channelType)}
        </DescriptionItem>
        <DescriptionItem label="状态">
          {toDeliveryRecordStatusText(deliveryRecord.status)}
        </DescriptionItem>
        <DescriptionItem label="创建时间">
          {deliveryRecord.createAt ? ymdhms(deliveryRecord.createAt) : "-"}
        </DescriptionItem>
        <DescriptionItem label="发送时间">
          {deliveryRecord.sendAt ? ymdhms(deliveryRecord.sendAt) : "-"}
        </DescriptionItem>
        <DescriptionItem label="收件人">{formatPhone}</DescriptionItem>
      </Description>
    </div>
  );
}
