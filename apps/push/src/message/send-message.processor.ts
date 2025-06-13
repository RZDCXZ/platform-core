import { InjectQueue, Process, Processor } from "@nestjs/bull";
import { InjectModel } from "@nestjs/mongoose";
import { Job, Queue } from "bull";
import { Model } from "mongoose";

import { JobResult } from "src/common";
import {
  ACTION_PUSH_MESSAGE,
  ACTION_SEND_MESSAGE,
  JOB_SEND_MESSAGE,
} from "src/config/constants";
import { CreateDeliveryRecordDto } from "src/delivery-record/dto/create-delivery-record.dto";
import {
  DeliveryRecord,
  DeliveryRecordDocument,
} from "src/delivery-record/entities/delivery-record.entity";

import { Message, MessageStatus } from "./entities/message.entity";
import { MessageService } from "./message.service";

@Processor(JOB_SEND_MESSAGE)
export class SendMessageProcessor {
  constructor(
    private readonly messageService: MessageService,
    @InjectModel(DeliveryRecord.name)
    private readonly DeliveryRecordModel: Model<DeliveryRecordDocument>,
    @InjectQueue(JOB_SEND_MESSAGE)
    private readonly sendMessageQueue: Queue,
  ) {}

  @Process(ACTION_SEND_MESSAGE)
  async sendMessageAction(job: Job): Promise<JobResult> {
    const result = {
      success: true,
      message: "ok",
    };
    const messageId = job.data;
    try {
      //0.检查发送条件

      job.log("checkMessage started");
      const message = await this.checkMessage(messageId);
      job.log("checkMessage finished");
      //1.构建投递记录并推送消息到mq
      job.log("createDeliveryRecords started");
      await this.createDeliveryRecords(job, message);
      job.log("createDeliveryRecords finished");
      //3.更新消息状态
      //如果一条投递记录都没有生成，则更新消息状态为失败,否则更新状态为发送中
      if (
        !(await this.DeliveryRecordModel.exists({
          messageId: messageId,
        }))
      ) {
        this.messageService.updateStatus(messageId, MessageStatus.FAILED);
      } else {
        this.messageService.updateStatus(messageId, MessageStatus.SENDING);
      }
      job.log("sendMessage finished");
    } catch (error) {
      job.log(`send message error: ${error}`);
      result.success = false;
      result.message = (error as any).message;
    }
    return result;
  }
  async checkMessage(messageId: string): Promise<Message> {
    //0.消息是否存在
    const message = await this.messageService.get(messageId);
    if (!message || message.deleteBy) {
      this.messageService.updateStatus(messageId, MessageStatus.FAILED);
      throw new Error(`Message ${messageId} not found or deleted`);
    }
    //1.消息状态是否为待发送
    if (message.messageStatus !== MessageStatus.PENDING) {
      throw new Error(`Message ${messageId} is not in pending status`);
    }
    //2.当前时间是否大于过期时间
    if (Date.now() > message.expiresAt.getTime()) {
      await this.messageService.updateStatus(messageId, MessageStatus.EXPIRED);
      throw new Error(`Message ${messageId} has expired`);
    }
    return message;
  }
  async createDeliveryRecords(job: Job, message: Message) {
    const { id: messageId, recipient: recipientIds, channelConfig } = message;
    //0.选择合适的服务商
    const providerMap = await this.messageService.matchProvider(channelConfig);
    //如果提供商全部为空，则抛出错误
    if (
      !providerMap.size ||
      [...providerMap.values()].every((v) => v === null)
    ) {
      this.messageService.updateStatus(messageId, MessageStatus.FAILED);
      throw new Error(`No provider found for message ${messageId}`);
    }
    //1.匹配收件人
    const recipients = await this.messageService.matchRecipients(
      message.project.id,
      recipientIds,
    );
    //如果候选人为空，则抛出错误
    if (!recipients || recipients.length === 0) {
      this.messageService.updateStatus(messageId, MessageStatus.FAILED);
      throw new Error(`No recipient found for message ${messageId}`);
    }
    const deliveryRecords: CreateDeliveryRecordDto[] =
      await this.messageService.createDeliveryRecords(
        message,
        providerMap,
        recipients,
      );
    //如果投递记录为空则抛出错误
    if (!deliveryRecords || deliveryRecords.length === 0) {
      this.messageService.updateStatus(messageId, MessageStatus.FAILED);
      throw new Error(`No delivery record created for message ${messageId}`);
    }
    //创建投递记录，并推送消息到MQ
    //TODO:大数量下分批处理
    for (const deliveryRecord of deliveryRecords) {
      try {
        const deliveryRecordDoc =
          await this.DeliveryRecordModel.create(deliveryRecord);
        //发送MQ消息
        const pushJob = await this.sendMessageQueue.add(
          ACTION_PUSH_MESSAGE,
          deliveryRecordDoc.id,
        );
        deliveryRecordDoc.jobId = pushJob.id.toString();
        await deliveryRecordDoc.save();
      } catch (error) {
        job.log(
          `create delivery record error: ${error} for recipient ${deliveryRecord.recipientId} and provider ${deliveryRecord.providerId} and message ${deliveryRecord.messageId}`,
        );
        continue;
      }
    }
  }
}
