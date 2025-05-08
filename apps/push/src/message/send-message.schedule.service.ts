import { Injectable } from "@nestjs/common";
import dayjs from "@repo/ts-utils/dayjs";

import { DeliveryRecordService } from "src/delivery-record/delivery-record.service";
import { DeliveryStatus } from "src/delivery-record/entities/delivery-record.entity";

import { Message, MessageStatus } from "./entities/message.entity";
import { MessageService } from "./message.service";

@Injectable()
export class SendMessageScheduleService {
  constructor(
    private readonly messageService: MessageService,
    private readonly deliveryRecordService: DeliveryRecordService,
  ) {}

  async checkMessage(messageId: string): Promise<Message> {
    const message = await this.messageService.get(messageId);
    if (!message) {
      throw new Error(`message ${messageId} not found`);
    }
    const { status } = message;
    if (status !== MessageStatus.PENDING) {
      throw new Error(`message ${messageId} is not in pending status`);
    }
    return message;
  }

  async setMessageAndDeliveryRecordExpired(messageId: string) {
    await this.messageService.update(messageId, {
      status: MessageStatus.EXPIRED,
    });
    await this.deliveryRecordService.batchUpdateDeliveryRecord(
      { messageId },
      { status: DeliveryStatus.EXPIRED },
    );
  }

  async sendMessage(messageId: string, expiresAt?: Date) {
    const limit = 1000;
    let deliveryRecords = await this.deliveryRecordService.list({
      messageId,
      status: [DeliveryStatus.PENDING],
      _limit: limit,
    });
    const total = await this.deliveryRecordService.count({
      messageId,
      status: [DeliveryStatus.PENDING],
    });
    let sent = 0;
    let delivered = 0;
    // eslint-disable-next-line prefer-const -- 历史遗留问题，暂时不删除
    let failed = 0;
    while (deliveryRecords.length > 0) {
      for (const deliveryRecord of deliveryRecords) {
        // 超时后将剩下的投递记录设置为已过期
        if (expiresAt && dayjs(expiresAt).isBefore(dayjs())) {
          await this.deliveryRecordService.batchUpdateDeliveryRecord(
            {
              messageId,
              status: [DeliveryStatus.PENDING],
            },
            { status: DeliveryStatus.EXPIRED },
          );
          break;
        }

        // TODO: 发送消息

        await this.deliveryRecordService.update(deliveryRecord.id, {
          status: DeliveryStatus.SENT,
          sendAt: new Date(),
        });
        sent++;

        // 投递完成
        await this.deliveryRecordService.update(deliveryRecord.id, {
          status: DeliveryStatus.DELIVERED,
          deliveredAt: new Date(),
        });
        delivered++;
      }
      deliveryRecords = await this.deliveryRecordService.list({
        messageId,
        status: [DeliveryStatus.PENDING],
        _limit: limit,
      });
    }
    await this.messageService.update(messageId, {
      status: MessageStatus.SENT,
      statusSummary: {
        total,
        sent,
        delivered,
        failed,
        read: 0,
      },
    });
  }
}
