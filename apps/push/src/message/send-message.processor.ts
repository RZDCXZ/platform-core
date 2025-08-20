import { InjectQueue, Process, Processor } from "@nestjs/bull";
import { InjectModel } from "@nestjs/mongoose";
import { Job, Queue } from "bull";
import MarkdownIt from "markdown-it";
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
  DeliveryRecordStatus,
} from "src/delivery-record/entities/delivery-record.entity";
import { DeviceService } from "src/device/device.service";
import { SMSSignatureService } from "src/sms-signature/sms-signature.service";
import { SMSTemplateService } from "src/sms-template/sms-template.service";

import {
  AppMsgChannelConfig,
  AppMsgChannelConfigBase,
  ChannelType,
  EmailMsgChannelConfig,
  EmailMsgChannelConfigBase,
  InSiteMsgChannelConfig,
  InSiteMsgChannelConfigBase,
  Message,
  MessageStatus,
  MktEmailMsgChannelConfig,
  MktSmsMsgChannelConfig,
  SmsMsgChannelConfig,
  SmsMsgChannelConfigBase,
  ChannelExtrasKey,
} from "./entities/message.entity";
import {
  getAppSender,
  getEmailSender,
  getSmsSender,
} from "./integration/sender-factory";
import { MessageService } from "./message.service";

// 初始化 markdown-it 实例
const md = new MarkdownIt();

@Processor(JOB_SEND_MESSAGE)
export class SendMessageProcessor {
  constructor(
    private readonly messageService: MessageService,
    @InjectModel(DeliveryRecord.name)
    private readonly DeliveryRecordModel: Model<DeliveryRecordDocument>,
    @InjectQueue(JOB_SEND_MESSAGE)
    private readonly sendMessageQueue: Queue,
    private readonly smsTemplateService: SMSTemplateService,
    private readonly smsSignatureService: SMSSignatureService,
    private readonly deviceService: DeviceService,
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
      const message = await this.checkSendMessage(messageId);
      job.log("checkMessage finished");
      //1.构建投递记录并推送消息到mq
      this.messageService.updateStatus(messageId, MessageStatus.SENDING);
      job.log("createDeliveryRecords started");
      await this.createDeliveryRecords(job, message);
      job.log("createDeliveryRecords finished");
      //3.更新消息状态
      //如果一条投递记录都没有生成，则更新消息状态为失败,否则更新状态为发送中
      if (
        !(await this.DeliveryRecordModel.exists({
          message: messageId,
        }))
      ) {
        this.messageService.updateStatus(messageId, MessageStatus.FAILED);
      }
      job.log("sendMessage finished");
    } catch (error) {
      job.log(`send message error: ${error}`);
      result.success = false;
      result.message = (error as any).message;
    }
    return result;
  }
  @Process(ACTION_PUSH_MESSAGE)
  async pushMessage(job: Job): Promise<JobResult> {
    const result = {
      success: true,
      message: "ok",
    };
    const deliveryRecordId = job.data;
    let messageId: string | undefined;
    try {
      //1.检查投递条件
      const deliveryRecord = await this.DeliveryRecordModel.findOne({
        _id: deliveryRecordId,
        deleteBy: { $exists: false },
      }).exec();
      //投递记录是否存在
      if (!deliveryRecord) {
        throw new Error(
          `DeliveryRecord ${deliveryRecordId} not found or deleted`,
        );
      }
      messageId = deliveryRecord.message.id;
      await this.checkPushMessage(deliveryRecord);
      //2.选择服务继续投递
      await this.pushByProvider(deliveryRecord);
    } catch (error) {
      job.log(`push message error: ${error}`);
      result.success = false;
      result.message = (error as any).message;
    } finally {
      //3.更新消息
      if (messageId) {
        //统计投递数量
        await this.messageService.collectMessageStatus(messageId);
        //更新消息状态
        if (
          !(await this.DeliveryRecordModel.exists({
            message: messageId,
            deleteBy: { $exists: false },
            status: DeliveryRecordStatus.PENDING,
          }))
        ) {
          //如果所有投递消息都失败，则更新消息状态为失败,否则为已发送
          const hasNonFailed = await this.DeliveryRecordModel.exists({
            message: messageId,
            deleteBy: { $exists: false },
            status: {
              $nin: [
                DeliveryRecordStatus.FAILED,
                DeliveryRecordStatus.EXPIRED,
                DeliveryRecordStatus.REVOKED,
              ],
            },
          });
          this.messageService.updateStatus(
            messageId,
            hasNonFailed ? MessageStatus.SENT : MessageStatus.FAILED,
          );
        }
      }
    }
    return result;
  }
  async checkSendMessage(messageId: string): Promise<Message> {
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
    if (message.expiresAt && Date.now() > message.expiresAt.getTime()) {
      await this.messageService.updateStatus(messageId, MessageStatus.EXPIRED);
      throw new Error(`Message ${messageId} has expired`);
    }
    return message;
  }
  async checkPushMessage(deliveryRecord: DeliveryRecordDocument) {
    const deliveryRecordId = deliveryRecord.id;
    if (!deliveryRecord.project) {
      deliveryRecord.status = DeliveryRecordStatus.FAILED;
      const error = `Project not found or deleted form Message ${deliveryRecordId}`;
      deliveryRecord.errorMessage = error;
      deliveryRecord.sendAt = new Date();
      await deliveryRecord.save();
      throw new Error(error);
    }
    if (
      deliveryRecord.channelType !== ChannelType.INSITE &&
      !deliveryRecord.provider
    ) {
      deliveryRecord.status = DeliveryRecordStatus.FAILED;
      const error = `Provider not found or deleted form Message ${deliveryRecordId}`;
      deliveryRecord.errorMessage = error;
      deliveryRecord.sendAt = new Date();
      await deliveryRecord.save();
      throw new Error(error);
    }
    if (!deliveryRecord.message) {
      deliveryRecord.status = DeliveryRecordStatus.FAILED;
      const error = `Message not found or deleted form Message ${deliveryRecordId}`;
      deliveryRecord.errorMessage = error;
      deliveryRecord.sendAt = new Date();
      await deliveryRecord.save();
      throw new Error(error);
    }
    if (!deliveryRecord.recipient) {
      deliveryRecord.status = DeliveryRecordStatus.FAILED;
      const error = `Recipient not found or deleted form Message ${deliveryRecordId}`;
      deliveryRecord.errorMessage = error;
      deliveryRecord.sendAt = new Date();
      await deliveryRecord.save();
      throw new Error(error);
    }
    //1.状态检查
    if (deliveryRecord.status !== DeliveryRecordStatus.PENDING) {
      const error = `DeliveryRecord ${deliveryRecordId} is not in pending status`;
      deliveryRecord.status = DeliveryRecordStatus.FAILED;
      deliveryRecord.errorMessage = error;
      deliveryRecord.sendAt = new Date();
      await deliveryRecord.save();
      throw new Error(error);
    }
    if (deliveryRecord.message.messageStatus !== MessageStatus.SENDING) {
      const error = `Message ${deliveryRecord.message.id} is not in sending status`;
      deliveryRecord.status = DeliveryRecordStatus.FAILED;
      deliveryRecord.errorMessage = error;
      deliveryRecord.sendAt = new Date();
      await deliveryRecord.save();
      throw new Error(error);
    }
    //2.当前时间是否大于过期时间
    if (
      deliveryRecord.message.expiresAt &&
      Date.now() > deliveryRecord.message.expiresAt.getTime()
    ) {
      const error = `Message ${deliveryRecord.message.id} has expired`;
      deliveryRecord.status = DeliveryRecordStatus.EXPIRED;
      deliveryRecord.errorMessage = error;
      deliveryRecord.sendAt = new Date();
      await deliveryRecord.save();
      throw new Error(error);
    }
  }
  async createDeliveryRecords(job: Job, message: Message) {
    const { id: messageId, recipient: recipientIds, channelConfig } = message;
    //0.选择合适的服务商
    const providerMap = await this.messageService.matchProvider(
      message.project.id,
      channelConfig,
    );
    //如果提供商全部为空，则抛出错误（但INSITE类型允许providerMap全为null）
    const needProviderTypes = message.channelConfig
      .map((cfg) => cfg.channelType)
      .filter((type) => type !== ChannelType.INSITE);
    if (
      needProviderTypes.length > 0 &&
      needProviderTypes.some((type) => !providerMap.get(type))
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
        const deliveryRecordDoc = await this.DeliveryRecordModel.create({
          status: DeliveryRecordStatus.PENDING,
          project: deliveryRecord.projectId,
          message: message.id,
          userId: deliveryRecord.userId,
          recipient: deliveryRecord.recipientId,
          provider: deliveryRecord.providerId
            ? deliveryRecord.providerId
            : null,
          retryCount: 0,
          channelType: deliveryRecord.channelType,
        });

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
  async pushByProvider(deliveryRecord: DeliveryRecordDocument) {
    try {
      if (deliveryRecord.channelType === ChannelType.INSITE) {
        const channelConfig = this.messageService.selectChannelConfigByLanguage(
          ChannelType.INSITE,
          deliveryRecord.recipient.lang || [],
          deliveryRecord.message.channelConfig,
        ) as InSiteMsgChannelConfig;
        await this.pushInSiteMessage(deliveryRecord, channelConfig);
        return;
      }
      // 其它类型依赖provider
      const provider = deliveryRecord.provider;
      if (!provider) {
        throw new Error("Provider not found for non-INSITE channel");
      }
      const message = deliveryRecord.message;
      const extras = JSON.parse(provider.extras ?? "{}");
      switch (deliveryRecord.channelType) {
        case ChannelType.SMS: {
          const channelConfig =
            this.messageService.selectChannelConfigByLanguage(
              ChannelType.SMS,
              deliveryRecord.recipient.lang || [],
              message.channelConfig,
            ) as SmsMsgChannelConfig;
          await this.pushSmsMessage(
            deliveryRecord,
            channelConfig,
            extras[ChannelExtrasKey.SMS],
          );
          break;
        }
        case ChannelType.MKTSMS: {
          const channelConfig =
            this.messageService.selectChannelConfigByLanguage(
              ChannelType.MKTSMS,
              deliveryRecord.recipient.lang || [],
              message.channelConfig,
            ) as MktSmsMsgChannelConfig;
          await this.pushSmsMessage(
            deliveryRecord,
            channelConfig,
            extras[ChannelExtrasKey.MKTEMAIL],
          );
          break;
        }
        case ChannelType.EMAIL: {
          const channelConfig =
            this.messageService.selectChannelConfigByLanguage(
              ChannelType.EMAIL,
              deliveryRecord.recipient.lang || [],
              message.channelConfig,
            ) as EmailMsgChannelConfig;
          await this.pushEmailMessage(
            deliveryRecord,
            channelConfig,
            extras[ChannelExtrasKey.EMAIL],
            provider.channelConfig?.email?.outbox,
          );
          break;
        }
        case ChannelType.MKTEMAIL: {
          const channelConfig =
            this.messageService.selectChannelConfigByLanguage(
              ChannelType.MKTEMAIL,
              deliveryRecord.recipient.lang || [],
              message.channelConfig,
            ) as MktEmailMsgChannelConfig;
          await this.pushEmailMessage(
            deliveryRecord,
            channelConfig,
            extras[ChannelExtrasKey.MKTEMAIL],
            provider.channelConfig?.marketEmail?.outbox,
          );
          break;
        }
        case ChannelType.APPPUSH: {
          const channelConfig =
            this.messageService.selectChannelConfigByLanguage(
              ChannelType.APPPUSH,
              deliveryRecord.recipient.lang || [],
              message.channelConfig,
            ) as AppMsgChannelConfig;
          await this.pushAppMessage(
            deliveryRecord,
            channelConfig,
            extras["appPush"],
          );
          break;
        }
        default:
          throw new Error(
            `Channel type ${deliveryRecord.channelType} not supported`,
          );
      }
    } catch (error) {
      throw error;
    }
  }
  async pushSmsMessage(
    deliveryRecord: DeliveryRecordDocument,
    channelConfig: SmsMsgChannelConfigBase,
    configs: Record<string, any>,
  ): Promise<void> {
    if (!configs) {
      const error = "缺少短信服务配置";
      deliveryRecord.status = DeliveryRecordStatus.FAILED;
      deliveryRecord.errorMessage = error;
      await deliveryRecord.save();
      throw new Error(error);
    }
    if (!channelConfig) {
      const error = "缺少短信渠道配置";
      deliveryRecord.status = DeliveryRecordStatus.FAILED;
      deliveryRecord.errorMessage = error;
      await deliveryRecord.save();
      throw new Error(error);
    }
    const smsSender = getSmsSender(deliveryRecord.provider!.type, configs);
    if (!smsSender) {
      const error = "短信服务未发现";
      deliveryRecord.status = DeliveryRecordStatus.FAILED;
      deliveryRecord.errorMessage = error;
      await deliveryRecord.save();
      throw new Error(error);
    }
    if (!deliveryRecord.recipient.phone) {
      const error = "收件人手机号不存在";
      deliveryRecord.status = DeliveryRecordStatus.FAILED;
      deliveryRecord.errorMessage = error;
      await deliveryRecord.save();
      throw new Error(error);
    }
    const template = await this.smsTemplateService.get(
      channelConfig.smsTemplateId,
    );
    if (!template) {
      const error = "短信模板不存在";
      deliveryRecord.status = DeliveryRecordStatus.FAILED;
      deliveryRecord.errorMessage = error;
      await deliveryRecord.save();
      throw new Error(error);
    }
    //todo签名是否存在，名字是否为空
    //签名ID是否存在
    if (!channelConfig.signatureId) {
      const error = "缺少签名";
      deliveryRecord.status = DeliveryRecordStatus.FAILED;
      deliveryRecord.errorMessage = error;
      await deliveryRecord.save();
      throw new Error(error);
    }

    const signature = await this.smsSignatureService.get(
      channelConfig.signatureId,
    );
    //短信签名不存在
    if (!signature || signature?.deleteAt || !signature.name) {
      const error = "短信签名不存在";
      deliveryRecord.status = DeliveryRecordStatus.FAILED;
      deliveryRecord.errorMessage = error;
      await deliveryRecord.save();
      throw new Error(error);
    }

    //通过id拿到name，赋值给        channelConfig.signature,
    try {
      //目前都是无参数短信，后面可能会拓展短信参数
      const sendResult = await smsSender.send(
        deliveryRecord.recipient.phone,
        template.providerTemplateId,
        signature.name,
        JSON.stringify({}),
      );
      deliveryRecord.status = sendResult.success
        ? DeliveryRecordStatus.SENT
        : DeliveryRecordStatus.FAILED;
      deliveryRecord.errorCode = sendResult.code;
      deliveryRecord.errorMessage = sendResult.message;
      deliveryRecord.providerMsgId = sendResult.providerMsgId;
      deliveryRecord.sendAt = new Date();
      await deliveryRecord.save();
    } catch (error) {
      deliveryRecord.status = DeliveryRecordStatus.FAILED;
      deliveryRecord.errorMessage = JSON.stringify(error);
      await deliveryRecord.save();
    }
  }
  async pushEmailMessage(
    deliveryRecord: DeliveryRecordDocument,
    channelConfig: EmailMsgChannelConfigBase,
    configs: Record<string, any>,
    outbox?: string,
  ): Promise<void> {
    if (!configs) {
      const error = "缺少邮件服务配置";
      deliveryRecord.status = DeliveryRecordStatus.FAILED;
      deliveryRecord.errorMessage = error;
      await deliveryRecord.save();
      throw new Error(error);
    }
    if (!channelConfig) {
      const error = "缺少邮件渠道配置";
      deliveryRecord.status = DeliveryRecordStatus.FAILED;
      deliveryRecord.errorMessage = error;
      await deliveryRecord.save();
      throw new Error(error);
    }
    if (!outbox) {
      const error = "缺少邮件发送者";
      deliveryRecord.status = DeliveryRecordStatus.FAILED;
      deliveryRecord.errorMessage = error;
      await deliveryRecord.save();
      throw new Error(error);
    }

    const sender = getEmailSender(deliveryRecord.provider!.type, configs);
    if (!sender) {
      const error = "邮件服务未发现";
      deliveryRecord.status = DeliveryRecordStatus.FAILED;
      deliveryRecord.errorMessage = error;
      await deliveryRecord.save();
      throw new Error(error);
    }
    if (!deliveryRecord.recipient.email) {
      const error = "收件人邮箱不存在";
      deliveryRecord.status = DeliveryRecordStatus.FAILED;
      deliveryRecord.errorMessage = error;
      await deliveryRecord.save();
      throw new Error(error);
    }

    // 在发送邮件前将 markdown 转换为 HTML
    const htmlContent = md.render(channelConfig.content);

    const sendResult = await sender.send(
      outbox,
      deliveryRecord.recipient.email,
      channelConfig.title,
      htmlContent,
      channelConfig.attachments,
      channelConfig.fromName,
      channelConfig.replyTo,
    );
    deliveryRecord.status = sendResult.success
      ? DeliveryRecordStatus.SENT
      : DeliveryRecordStatus.FAILED;
    deliveryRecord.errorCode = sendResult.code;
    deliveryRecord.errorMessage = sendResult.message;
    deliveryRecord.providerMsgId = sendResult.providerMsgId;
    deliveryRecord.sendAt = new Date();
    await deliveryRecord.save();
  }

  async pushAppMessage(
    deliveryRecord: DeliveryRecordDocument,
    channelConfig: AppMsgChannelConfigBase,
    configs: Record<string, any>,
  ): Promise<void> {
    if (!configs) {
      const error = "缺少App推送服务配置";
      deliveryRecord.status = DeliveryRecordStatus.FAILED;
      deliveryRecord.errorMessage = error;
      await deliveryRecord.save();
      throw new Error(error);
    }
    if (!channelConfig) {
      const error = "缺少App推送渠道配置";
      deliveryRecord.status = DeliveryRecordStatus.FAILED;
      deliveryRecord.errorMessage = error;
      await deliveryRecord.save();
      throw new Error(error);
    }

    let sender;
    try {
      sender = getAppSender(deliveryRecord.provider!.type, configs);
    } catch (error: any) {
      // 捕获构造函数的配置错误
      const errorMessage = error.message || "App推送服务配置错误";
      deliveryRecord.status = DeliveryRecordStatus.FAILED;
      deliveryRecord.errorMessage = errorMessage;
      await deliveryRecord.save();
      throw new Error(errorMessage);
    }

    if (!sender) {
      const error = "App推送服务未发现";
      deliveryRecord.status = DeliveryRecordStatus.FAILED;
      deliveryRecord.errorMessage = error;
      await deliveryRecord.save();
      throw new Error(error);
    }

    // 查找最近活跃的设备
    const targetDevice = await this.deviceService.getMostActiveDeviceByUserId(
      deliveryRecord.recipient.userId,
      deliveryRecord.project.id,
      deliveryRecord.provider?.id,
    );

    if (!targetDevice) {
      const error = "收件人没有注册的设备，无法发送App推送";
      deliveryRecord.status = DeliveryRecordStatus.FAILED;
      deliveryRecord.errorMessage = error;
      await deliveryRecord.save();
      throw new Error(error);
    }

    try {
      const sendResult = await sender.send(
        targetDevice.deviceToken,
        channelConfig.title,
        channelConfig.content,
        channelConfig.badge,
        channelConfig.action,
        channelConfig.actionContent,
      );

      deliveryRecord.status = sendResult.success
        ? DeliveryRecordStatus.SENT
        : DeliveryRecordStatus.FAILED;
      deliveryRecord.errorCode = sendResult.code;
      deliveryRecord.errorMessage = sendResult.message;
      deliveryRecord.providerMsgId = sendResult.providerMsgId;
      deliveryRecord.sendAt = new Date();
      await deliveryRecord.save();
    } catch (error) {
      deliveryRecord.status = DeliveryRecordStatus.FAILED;
      deliveryRecord.errorMessage = JSON.stringify(error);
      await deliveryRecord.save();
    }
  }

  async pushInSiteMessage(
    deliveryRecord: DeliveryRecordDocument,
    channelConfig: InSiteMsgChannelConfigBase,
  ): Promise<void> {
    if (!channelConfig) {
      const error = "缺少应用内消息推送渠道配置";
      deliveryRecord.status = DeliveryRecordStatus.FAILED;
      deliveryRecord.errorMessage = error;
      await deliveryRecord.save();
      throw new Error(error);
    }
    if (
      !channelConfig.content &&
      !channelConfig.html &&
      !channelConfig.markdown
    ) {
      const error = "内容、HTML内容、MD格式内容至少填写一项";
      deliveryRecord.status = DeliveryRecordStatus.FAILED;
      deliveryRecord.errorMessage = error;
      await deliveryRecord.save();
      throw new Error(error);
    }

    // 站内信只需记录投递，不需要实际推送
    deliveryRecord.status = DeliveryRecordStatus.DELIVERED;
    deliveryRecord.sendAt = new Date();
    deliveryRecord.deliveredAt = new Date();
    await deliveryRecord.save();
  }
}
