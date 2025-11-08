"use client";

import { getFormattedPhoneNumber } from "@repo/ts-utils/phone";
import { ymdhms } from "@repo/ts-utils/time";

import { Description, DescriptionItem } from "@/components/description";
import { Badge } from "@/components/ui/badge";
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
        <DescriptionItem label="消息标签">
          <div className="flex items-center gap-2">
            {deliveryRecord.message.tags?.length
              ? deliveryRecord.message.tags?.map((tag) => (
                  <Badge key={tag} className="text-primary bg-primary/10">
                    {tag}
                  </Badge>
                ))
              : "-"}
          </div>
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
        <DescriptionItem label="送达时间">
          {deliveryRecord.deliveredAt
            ? ymdhms(deliveryRecord.deliveredAt)
            : "-"}
        </DescriptionItem>
        <DescriptionItem label="阅读时间">
          {deliveryRecord.readAt ? ymdhms(deliveryRecord.readAt) : "-"}
        </DescriptionItem>
        <DescriptionItem label="收件人">{formatPhone}</DescriptionItem>
      </Description>
    </div>
  );
}
