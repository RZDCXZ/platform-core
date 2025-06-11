import { listUsers } from "@haivivi/auth-sdk-ts-fetch";
import { Injectable } from "@nestjs/common";
import dayjs from "@repo/ts-utils/dayjs";
import { HydratedDocument } from "mongoose";

import { DeliveryRecordService } from "src/delivery-record/delivery-record.service";
import { CreateDeliveryRecordDto } from "src/delivery-record/dto/create-delivery-record.dto";
import { DeliveryStatus } from "src/delivery-record/entities/delivery-record.entity";
import { RecipientService } from "src/recipient/recipient.service";

import {
  ChannelType,
  Message,
  MessageDoc,
  MessageStatus,
} from "./entities/message.entity";
import { MessageService } from "./message.service";

@Injectable()
export class SendMessageScheduleService {
  constructor(
    private readonly messageService: MessageService,
    private readonly deliveryRecordService: DeliveryRecordService,
    private readonly recipientService: RecipientService,
  ) {}

  async checkMessage(messageId: string): Promise<Message> {
    const message = await this.messageService.get(messageId);
    if (!message) {
      throw new Error(`message ${messageId} not found`);
    }
    const { messageStatus, expiresAt } = message;
    if (messageStatus !== MessageStatus.PENDING) {
      throw new Error(`message ${messageId} is not in pending status`);
    }

    if (expiresAt && dayjs(expiresAt).isBefore(dayjs())) {
      // await this.messageService.update(messageId, {
      //   messageStatus: MessageStatus.EXPIRED,
      // });
      throw new Error(`message ${messageId} has expired`);
    }
    return message;
  }

  /**
   * 遍历userIds数组或者全部users
   * @param page
   * @param limit
   * @param userIds
   * @returns
   */
  async iterateUsers(
    page: number,
    limit: number,
    userIds?: string[],
  ): Promise<string[]> {
    if (userIds) {
      return userIds.slice((page - 1) * limit, page * limit);
    }
    const users = await listUsers({
      query: {
        _limit: limit,
        _offset: (page - 1) * limit,
      },
    });
    return users.data.map((user) => user.id);
  }

  async createDeliveryRecords(message: Message) {
    const { id: messageId, project, recipient } = message;
    const contents = (message as HydratedDocument<MessageDoc>).toObject();
    if (!contents) {
      return;
    }

    const limit = 1000;
    let page = 1;
    const userIds = await this.iterateUsers(page, limit, recipient);

    while (userIds.length > 0) {
      const existsRecipients = await this.recipientService.list({
        _limit: userIds.length,
      });
      const deliveryRecordsData: CreateDeliveryRecordDto[] = [];
      for (const recipient of existsRecipients) {
        contents &&
          Object.keys(contents).forEach((key) => {
            if (contents[key]) {
              deliveryRecordsData.push({
                status: DeliveryStatus.PENDING,
                projectId: project.id,
                messageId,
                userId: recipient.userId,
                recipientId: recipient.id,
                channel: ChannelType.EMAIL,
                language: contents[key].languageItems[0].languageCode,
                contents: {
                  [key]: {
                    ...contents[key].languageItems[0],
                    ...(key === "sms" &&
                      contents[key].languageItems[0]?.template && {
                        template: contents[key].languageItems[0]?.template.id,
                      }),
                    channelId: contents[key].channel.id,
                  },
                },
                // 取渠道的第一个提供商
                providerId: contents[key].channel.providers[0].id,
                createBy: message.createBy,
              });
            }
          });
      }
      deliveryRecordsData.length &&
        (await this.deliveryRecordService.batchCreate(deliveryRecordsData));
      page++;
      //  userIds = await this.iterateUsers(page, limit, recipient);
    }
  }

  //async sendMessage(messageId: string, expiresAt?: Date) {
  // const limit = 1000;
  // let deliveryRecords = await this.deliveryRecordService.list({
  //   messageId,
  //   status: [DeliveryStatus.PENDING],
  //   _limit: limit,
  // });
  // const total = await this.deliveryRecordService.count({
  //   messageId,
  //   status: [DeliveryStatus.PENDING],
  // });
  //let sent = 0;
  // eslint-disable-next-line prefer-const -- 历史遗留问题，暂时不删除
  // while (deliveryRecords.length > 0) {
  //   for (const deliveryRecord of deliveryRecords) {
  //     // 超时后将剩下的投递记录设置为已过期
  //     if (expiresAt && dayjs(expiresAt).isBefore(dayjs())) {
  //       await this.deliveryRecordService.batchUpdateDeliveryRecord(
  //         {
  //           messageId,
  //           status: [DeliveryStatus.PENDING],
  //         },
  //         { status: DeliveryStatus.EXPIRED },
  //       );
  //       break;
  //     }
  //     await this.deliveryRecordService.send(deliveryRecord.id);
  //     sent++;
  //   }
  //   deliveryRecords = await this.deliveryRecordService.list({
  //     messageId,
  //     status: [DeliveryStatus.PENDING],
  //     _limit: limit,
  //   });
  // }
  // await this.messageService.update(messageId, {
  //   mess: MessageStatus.SENT,
  //   statusSummary: {
  //     total,
  //     sent,
  //     delivered: 0,
  //     failed,
  //     read: 0,
  //   },
  // });
  //}
}
