import { InjectQueue } from "@nestjs/bull";
import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
  PreconditionFailedException,
} from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import dayjs from "@repo/ts-utils/dayjs";
import { Queue } from "bull";
import { Model } from "mongoose";

import { errCodes } from "src/common";
import { BaseDeleteDto } from "src/common/base-delete.dto";
import { ACTION_SEND_MESSAGE, JOB_SEND_MESSAGE } from "src/config/constants";
import { DeliveryRecordService } from "src/delivery-record/delivery-record.service";
import { CreateDeliveryRecordDto } from "src/delivery-record/dto/create-delivery-record.dto";
import { DeliveryRecordStatus } from "src/delivery-record/entities/delivery-record.entity";
import { buildMongooseQuery } from "src/lib/mongoose-helper";
import { Provider, ProviderType } from "src/provider/entities/provider.entity";
import { ProviderService } from "src/provider/provider.service";
import { Recipient } from "src/recipient/entities/recipient.entity";
import { RecipientService } from "src/recipient/recipient.service";
import { SMSTemplateService } from "src/sms-template/sms-template.service";

import { CreateMessageDto } from "./dto/create-message.dto";
import { ListMessageDto } from "./dto/list-message.dto";
import { SendTestMessageDto } from "./dto/send-test-message.dto";
import { UpdateMessageDto } from "./dto/update-message.dto";
import {
  ChannelType,
  EmailMsgChannelConfigBase,
  Message,
  MessageChannelConfig,
  MessageDocument,
  MessageStatus,
  SmsMsgChannelConfigBase,
} from "./entities/message.entity";
import { NodeMailerEmailSender } from "./integration/email/email-sender-nodemailer";
import { PostmarkEmailSender } from "./integration/email/email-sender-postmark";
import { AliyunSmsSender } from "./integration/sms/sms-sender-aliyun";
import { HuoshanyunSmsSender } from "./integration/sms/sms-sender-huoshanyun";

@Injectable()
export class MessageService {
  constructor(
    @InjectModel(Message.name)
    private readonly MessageModel: Model<MessageDocument>,
    private readonly providerService: ProviderService,
    private readonly recipientService: RecipientService,
    private readonly deliveryRecordService: DeliveryRecordService,
    private readonly smstemplateService: SMSTemplateService,
    @InjectQueue(JOB_SEND_MESSAGE)
    private readonly sendMessageQueue: Queue,
  ) {}

  /**
   * 检查渠道配置
   * @param projectId
   * @param messageChannelConfigs
   */
  async checkChannelConfig(
    projectId: string,
    messageChannelConfigs: MessageChannelConfig[],
  ) {
    for (const config of messageChannelConfigs) {
      switch (config.channelType) {
        //使用短信时需要传递签名和模板ID
        case ChannelType.SMS:
        case ChannelType.MKTSMS: {
          const smsConifg = config as SmsMsgChannelConfigBase;
          if (!smsConifg || !smsConifg.signature || !smsConifg.smsTemplateId) {
            throw new BadRequestException({
              code: errCodes.VALIDATE_FAILED,
              message: `${config.channelType} channel requires signature and SMS template ID to be configured.`,
              details: [
                {
                  field: "channelConfig",
                  message: `${config.channelType} channel requires signature and SMS template ID to be configured.`,
                },
              ],
            });
          }
          //模版id是否属于项目
          const smsTemplate = await this.smstemplateService.get(
            smsConifg.smsTemplateId,
          );
          if (!smsTemplate || projectId !== smsTemplate.project.id) {
            throw new ConflictException({
              code: errCodes.SMS_TEMPLATE_NOT_BELONG_PROJECT,
              message: `SMS template "${smsConifg.smsTemplateId}" does not belong to the selected project or does not exist.`,
            });
          }
          //签名是否在提供商中存在
          const signatureList =
            config.channelType === ChannelType.SMS
              ? smsTemplate?.provider.channelConfig?.sms?.signatures
              : config.channelType === ChannelType.MKTSMS
                ? smsTemplate?.provider.channelConfig?.marketSms?.signatures
                : null;

          if (!signatureList?.includes(smsConifg.signature)) {
            throw new ConflictException({
              code: errCodes.SMS_SIGNATURE_NOT_IN_PROVIDER,
              message: `Signature "${smsConifg.signature}" is not available in provider "${smsTemplate.provider.name}". Available signatures: ${signatureList?.join(", ") || "none"}.`,
              details: [
                {
                  field: "channelConfig",
                  message:
                    "Please select a valid signature from the provider's signature list.",
                },
              ],
            });
          }

          break;
        }
        //使用邮件时需要传递邮件内容
        case ChannelType.EMAIL:
        case ChannelType.MKTEMAIL: {
          const emailConifg = config as EmailMsgChannelConfigBase;
          if (!emailConifg || !emailConifg.content) {
            throw new BadRequestException({
              code: errCodes.VALIDATE_FAILED,
              message: `${config.channelType} channel configuration is incomplete. Email content is required.`,
              details: [
                {
                  field: "channelConfig",
                  message: `${config.channelType} channel configuration is incomplete. Email content is required.`,
                },
              ],
            });
          }
          break;
        }
      }
    }
  }
  /**
   * 检查接收者
   * @param projectId
   * @param recipient
   */
  async checkRecipient(projectId: string, recipient?: string[]) {
    if (recipient && Array.isArray(recipient) && recipient.length > 0) {
      const invalidRecipients: string[] = [];
      for (const recipientId of recipient) {
        try {
          const recipient = await this.recipientService.get(recipientId);
          if (!recipient) {
            invalidRecipients.push(recipientId);
          } else {
            if (recipient.project?.id !== projectId) {
              invalidRecipients.push(recipientId);
            }
          }
        } catch (error) {
          invalidRecipients.push(recipientId);
        }
      }

      if (invalidRecipients.length > 0) {
        throw new BadRequestException({
          code: errCodes.RECIPIENT_NOT_BELONG_PROJECT,
          message: `Invalid recipients found: ${invalidRecipients.join(
            ", ",
          )}. Please ensure all recipients belong to the selected project.`,
          details: invalidRecipients.map((recipientId) => ({
            field: "recipient",
            message: `Recipient ${recipientId} does not belong to the selected project or does not exist.`,
          })),
        });
      }
    }
  }

  async cheeckSendData(message: Message) {
    //1.检查是否有匹配的供应商
    const providerMap = await this.matchProvider(
      message.project.id,
      message.channelConfig,
    );
    //如果提供商全部为空，则抛出错误
    if (
      !providerMap.size ||
      [...providerMap.values()].every((v) => v === null)
    ) {
      await this.updateStatus(message.id, MessageStatus.DRAFT);
      throw new BadRequestException({
        code: errCodes.VALIDATE_FAILED,
        message: `No provider found for message ${message.id}`,
      });
    }
    //2.检查是否有匹配的接收人
    const recipients = await this.matchRecipients(
      message.project.id,
      message.recipient,
    );
    if (!recipients || recipients.length === 0) {
      await this.updateStatus(message.id, MessageStatus.DRAFT);
      throw new BadRequestException({
        code: errCodes.VALIDATE_FAILED,
        message: `No recipient found for message ${message.id}`,
      });
    }
    //3.检查是否能创建发送记录
    const deliveryRecords: CreateDeliveryRecordDto[] =
      await this.createDeliveryRecords(message, providerMap, recipients);
    if (!deliveryRecords || deliveryRecords.length === 0) {
      await this.updateStatus(message.id, MessageStatus.DRAFT);

      // 详细分析为什么无法创建投递记录
      const channelTypes = message.channelConfig.map((c) => c.channelType);
      const missingContactInfo: string[] = [];

      for (const recipient of recipients) {
        for (const channelType of channelTypes) {
          if (
            (channelType === ChannelType.SMS ||
              channelType === ChannelType.MKTSMS) &&
            !recipient.phone
          ) {
            missingContactInfo.push(
              `Recipient ${recipient.userId} missing phone number for ${channelType} channel`,
            );
          }
          if (
            (channelType === ChannelType.EMAIL ||
              channelType === ChannelType.MKTEMAIL) &&
            !recipient.email
          ) {
            missingContactInfo.push(
              `Recipient ${recipient.userId} missing email address for ${channelType} channel`,
            );
          }
        }
      }

      if (missingContactInfo.length > 0) {
        throw new BadRequestException({
          code: errCodes.RECIPIENT_MISSING_CONTACT_INFO,
          message: `Cannot create delivery records: Recipients are missing required contact information. ${missingContactInfo.join("; ")}`,
          details: missingContactInfo.map((info) => ({
            field: "recipient",
            message: info,
          })),
        });
      } else {
        throw new BadRequestException({
          code: errCodes.NO_DELIVERY_RECORD_CREATED,
          message: `No delivery record created for message ${message.id}. Please check channel configuration and recipient contact information.`,
        });
      }
    }
  }
  /**
   * 检查消息日期
   * @param expiresAt
   * @param scheduledAt
   */
  checkMessageDate(expiresAt: Date, scheduledAt?: Date) {
    const now = dayjs();
    // 1. scheduledAt 如果存在， 必须大于当前时间
    if (scheduledAt && scheduledAt <= now.toDate()) {
      throw new BadRequestException({
        code: errCodes.VALIDATE_FAILED,
        message: "scheduledAt must be greater than current time",
        details: [
          {
            field: "scheduledAt",
            message: "scheduledAt must be greater than current time",
          },
        ],
      });
    }

    // 2. expiresAt 必须大于 scheduledAt
    if (scheduledAt && expiresAt <= scheduledAt) {
      throw new BadRequestException({
        code: errCodes.VALIDATE_FAILED,
        message: "expiresAt must be greater than scheduledAt",
        details: [
          {
            field: "expiresAt",
            message: "expiresAt must be greater than scheduledAt",
          },
        ],
      });
    }
    // 3. expiresAt 必须大于当前时间
    if (expiresAt <= now.toDate()) {
      throw new BadRequestException({
        code: errCodes.VALIDATE_FAILED,
        message: "expiresAt must be greater than current time",
        details: [
          {
            field: "expiresAt",
            message: "expiresAt must be greater than current time",
          },
        ],
      });
    }
  }

  /**
   * 匹配供应商
   * @param messageChannelConfigs
   */
  async matchProvider(
    projectId: string,
    messageChannelConfigs: MessageChannelConfig[],
  ): Promise<Map<ChannelType, Provider | null>> {
    const providerMap: Map<ChannelType, Provider | null> = new Map();
    for (const config of messageChannelConfigs) {
      switch (config.channelType) {
        case ChannelType.SMS:
        case ChannelType.MKTSMS: {
          const smsConifg = config as SmsMsgChannelConfigBase;
          const provider =
            await this.providerService.getByTemplateIdAndSignature(
              smsConifg.channelType,
              smsConifg.smsTemplateId,
              smsConifg.signature,
            );
          providerMap.set(config.channelType, provider);
          break;
        }
        case ChannelType.EMAIL:
        case ChannelType.MKTEMAIL: {
          const provider = await this.providerService.getByEmailType(
            config.channelType == ChannelType.EMAIL ? "email" : "marketEmail",
            projectId,
          );
          providerMap.set(config.channelType, provider);
          break;
        }
      }
    }
    return providerMap;
  }

  /**
   * 匹配收件人
   * TODO:大量收件人情况下需要分批获取
   * @param projectId
   * @param recipientIds
   */
  async matchRecipients(
    projectId: string,
    recipientIds?: string[],
  ): Promise<Recipient[]> {
    //如果收件人为空则匹配项目下所有收件人
    if (!recipientIds || recipientIds.length === 0) {
      return this.recipientService.getAllByProjectId(projectId);
    } else {
      return this.recipientService.getByIds(recipientIds);
    }
  }

  /**
   * 生成投递记录
   */
  async createDeliveryRecords(
    message: Message,
    providerMap: Map<ChannelType, Provider | null>,
    recipients: Recipient[],
  ): Promise<CreateDeliveryRecordDto[]> {
    const deliveryRecords: CreateDeliveryRecordDto[] = [];
    for (const [channel, provider] of providerMap.entries()) {
      if (!provider) continue; //没有服务商则跳过
      for (const recipient of recipients) {
        try {
          if (
            (channel === ChannelType.EMAIL ||
              channel === ChannelType.MKTEMAIL) &&
            !recipient.email
          )
            continue; //邮件收件人不存在则跳过
          if (
            (channel === ChannelType.SMS || channel === ChannelType.MKTSMS) &&
            !recipient.phone
          )
            continue; //短信收件人不存在则跳过

          //创建投递记录
          deliveryRecords.push({
            status: DeliveryRecordStatus.PENDING,
            projectId: message.project.id,
            messageId: message.id,
            userId: recipient.userId,
            recipientId: recipient.id,
            providerId: provider.id,
            channelType: channel,
          });
        } catch (error) {
          console.error(
            `create delivery record error: ${error} for recipient ${recipient.id} and channel ${channel}`,
          );
          continue;
        }
      }
    }
    return deliveryRecords;
  }

  async create(createDto: CreateMessageDto): Promise<MessageDocument> {
    //1.消息时间检查
    this.checkMessageDate(createDto.expiresAt, createDto.scheduledAt);
    //2.channelConfig参数验证
    await this.checkChannelConfig(createDto.project, createDto.channelConfig);
    //3.收件人检查
    await this.checkRecipient(createDto.project, createDto.recipient);
    const createdMessage = new this.MessageModel({
      ...createDto,
      messageStatus: createDto.publish
        ? MessageStatus.PENDING
        : MessageStatus.DRAFT,
      statusSummary: {
        recipientCount: 0,
        sentCount: 0,
        deliveredCount: 0,
        readCount: 0,
        failedCount: 0,
      },
    });
    const message = await createdMessage.save();
    if (createDto.publish) {
      //发送前检查
      await this.cheeckSendData(message);
      return this.public(message);
    }
    return message;
  }
  async public(message: MessageDocument): Promise<MessageDocument> {
    let job;

    try {
      // 计算延迟时间，处理scheduledAt为空或无效的情况
      let delay = 0;
      if (message.scheduledAt) {
        delay = dayjs(message.scheduledAt).diff(dayjs(), "ms");
        if (delay < 0) {
          throw new BadRequestException({
            code: errCodes.MESSAGE_SCHEDULE_INVALID,
            message: `Scheduled time cannot be in the past. Current time: ${dayjs().format("YYYY-MM-DD HH:mm:ss")}, scheduled: ${dayjs(message.scheduledAt).format("YYYY-MM-DD HH:mm:ss")}`,
            details: [
              {
                field: "scheduledAt",
                message: "Scheduled time must be in the future",
              },
            ],
          });
        }
      }

      // 添加队列任务，处理队列操作可能的失败
      job = await this.sendMessageQueue.add(ACTION_SEND_MESSAGE, message.id, {
        delay,
      });
    } catch (error) {
      if (error instanceof BadRequestException) {
        throw error; // 重新抛出业务错误
      }
      // 队列操作失败
      throw new BadRequestException({
        code: errCodes.QUEUE_OPERATION_FAILED,
        message: `Failed to schedule message for sending: ${(error as Error).message}`,
        details: [
          {
            field: "messageQueue",
            message:
              "Message queue service is unavailable or failed to accept the task",
          },
        ],
      });
    }

    try {
      // 更新消息状态和jobId
      message.jobId = job.id.toString();
      message.messageStatus = MessageStatus.PENDING;
      await message.save();
      return message;
    } catch (saveError) {
      // 如果消息保存失败，清理已创建的队列任务
      try {
        await job.remove();
      } catch (removeError) {
        console.error(
          `Failed to remove job ${job.id} after save error:`,
          removeError,
        );
      }

      throw new BadRequestException({
        code: errCodes.VALIDATE_FAILED,
        message: `Failed to update message status after scheduling: ${(saveError as Error).message}`,
        details: [
          {
            field: "messageStatus",
            message: "Failed to update message status to PENDING",
          },
        ],
      });
    }
  }

  async get(messageId: string): Promise<MessageDocument | null> {
    return this.MessageModel.findById(messageId).exec();
  }
  count(queryDto: ListMessageDto): Promise<number> {
    const { filter } = buildMongooseQuery(queryDto);
    const finalFilter: Record<string, any> = { ...filter };
    delete finalFilter.channelTypes;
    const { channelTypes } = queryDto;
    if (Array.isArray(channelTypes) && channelTypes.length > 0) {
      finalFilter.channelConfig = {
        $elemMatch: {
          channelType: { $in: channelTypes },
        },
      };
    }
    return this.MessageModel.countDocuments(finalFilter).exec();
  }
  async list(queryDto: ListMessageDto): Promise<MessageDocument[]> {
    const {
      limit = 10,
      sort,
      offset = 0,
      filter,
    } = buildMongooseQuery(queryDto);
    const finalFilter: Record<string, any> = { ...filter };
    delete finalFilter.channelTypes;
    const { channelTypes } = queryDto;
    if (Array.isArray(channelTypes) && channelTypes.length > 0) {
      finalFilter.channelConfig = {
        $elemMatch: {
          channelType: { $in: channelTypes },
        },
      };
    }
    return this.MessageModel.find(finalFilter)
      .sort(sort)
      .skip(offset)
      .limit(limit)
      .exec();
  }

  async delete(messageId: string, deleteDto: BaseDeleteDto) {
    // 首先查找消息
    const message = await this.MessageModel.findById(messageId).lean();

    if (!message) {
      throw new NotFoundException({
        code: errCodes.MESSAGE_NOT_FOUND,
        message: `Message with ID ${messageId} not found`,
      });
    }

    // 检查消息状态是否允许删除
    const allowedStatuses = [
      MessageStatus.DRAFT,
      MessageStatus.FAILED,
      MessageStatus.EXPIRED,
    ];
    if (!allowedStatuses.includes(message.messageStatus)) {
      throw new ConflictException({
        code: errCodes.MESSAGE_STATUS_INVALID,
        message: `Cannot delete message with status ${message.messageStatus}. Only DRAFT, FAILED, or EXPIRED messages can be deleted.`,
        details: {
          currentStatus: message.messageStatus,
          allowedStatuses: allowedStatuses,
        },
      });
    }
    // 删除消息
    return this.MessageModel.findByIdAndUpdate(messageId, {
      ...deleteDto,
      messageStatus: MessageStatus.DELETED,
    }).exec();
  }
  async send(messageId: string): Promise<MessageDocument> {
    const message = await this.MessageModel.findById(messageId).exec();
    if (!message) {
      throw new NotFoundException({
        code: errCodes.MESSAGE_NOT_FOUND,
        message: `Message with ID ${messageId} not found`,
      });
    }
    // 检查消息状态是否为PENDING
    if (message.messageStatus !== MessageStatus.PENDING) {
      throw new ConflictException({
        code: errCodes.MESSAGE_STATUS_INVALID,
        message: `Cannot send message with status ${message.messageStatus}. Only PENDING messages can be sent.`,
        details: {
          currentStatus: message.messageStatus,
          allowedStatus: MessageStatus.PENDING,
        },
      });
    }
    return message.save();
  }

  async recall(messageId: string): Promise<MessageDocument> {
    // 首先查找消息
    const message = await this.MessageModel.findById(messageId)
      .populate("project")
      .exec();

    if (!message) {
      throw new NotFoundException({
        code: errCodes.MESSAGE_NOT_FOUND,
        message: `Message with ID ${messageId} not found`,
      });
    }

    // 检查消息状态是否为PENDING或SENDING
    const allowedStatuses = [MessageStatus.PENDING, MessageStatus.SENDING];
    if (!allowedStatuses.includes(message.messageStatus)) {
      throw new ConflictException({
        code: errCodes.MESSAGE_STATUS_INVALID,
        message: `Cannot recall message with status ${message.messageStatus}. Only PENDING or SENDING messages can be recalled.`,
        details: {
          currentStatus: message.messageStatus,
          allowedStatuses: allowedStatuses,
        },
      });
    }

    // TODO: 实际的撤回消息逻辑
    // 1. 如果消息正在发送中，需要停止发送任务
    // 2. 如果有关联的jobId，需要取消相关的异步任务
    // 3. 可能需要通知相关服务停止处理该消息

    // 更新消息状态为REVOKED
    message.messageStatus = MessageStatus.REVOKED;
    message.updateAt = new Date();

    return message.save();
  }

  async update(
    messageId: string,
    updateDto: UpdateMessageDto,
  ): Promise<MessageDocument | null> {
    const message = await this.MessageModel.findById(messageId).lean();
    if (!message) {
      throw new NotFoundException({
        code: errCodes.MESSAGE_NOT_FOUND,
        message: `Message with ID ${messageId} not found`,
      });
    }
    // 检查消息状态是否为DRAFT
    if (message.messageStatus !== MessageStatus.DRAFT) {
      throw new ConflictException({
        code: errCodes.MESSAGE_STATUS_INVALID,
        message: `Cannot update message with status ${message.messageStatus}. Only DRAFT messages can be updated.`,
        details: {
          currentStatus: message.messageStatus,
          allowedStatus: MessageStatus.DRAFT,
        },
      });
    }
    //1.消息时间检查
    this.checkMessageDate(updateDto.expiresAt, updateDto.scheduledAt);
    //2.channelConfig参数验证
    await this.checkChannelConfig(
      updateDto.project ?? message.project.id,
      updateDto.channelConfig,
    );
    //3.收件人检查
    await this.checkRecipient(
      updateDto.project ?? message.project.id,
      updateDto.recipient,
    );

    const newMessage = await this.MessageModel.findByIdAndUpdate(
      messageId,
      {
        ...updateDto,
        messageStatus: updateDto.publish
          ? MessageStatus.PENDING
          : MessageStatus.DRAFT,
      },
      {
        new: true,
      },
    ).exec();
    if (!newMessage) {
      throw new NotFoundException({
        code: errCodes.MESSAGE_NOT_FOUND,
        message: `Updated message with ID ${messageId} not found`,
      });
    }
    if (updateDto.publish) {
      //发送前检查
      await this.cheeckSendData(newMessage);
      return this.public(newMessage);
    }
    return newMessage;
  }
  async updateStatus(
    messageId: string,
    messageStatus: MessageStatus,
  ): Promise<void> {
    await this.MessageModel.findByIdAndUpdate(messageId, {
      messageStatus: messageStatus,
    });
    return;
  }

  /**
   * 统计消息的发送情况
   * @param messageId
   * @returns
   */
  async collectMessageStatus(messageId: string): Promise<MessageDocument> {
    const message = await this.MessageModel.findById(messageId);
    if (!message) {
      throw new NotFoundException({
        code: errCodes.MESSAGE_NOT_FOUND,
        message: `Message with ID ${messageId} not found`,
        details: [
          {
            field: "messageId",
            message: `Message with ID ${messageId} not found`,
          },
        ],
      });
    }

    const statusSummary =
      await this.deliveryRecordService.collectMessageStatusByMessageId(
        messageId,
      );
    message.statusSummary = statusSummary;
    await message.save();
    return message;
  }
  async sendTestMessage(sendTestMessageDto: SendTestMessageDto) {
    const configs = sendTestMessageDto.configs ?? {};
    switch (sendTestMessageDto.providerType) {
      case ProviderType.HUOSHANYUN: {
        const smsService = new HuoshanyunSmsSender(configs);
        return await smsService.send(
          configs["phone"],
          configs["templateId"],
          configs["signature"],
          configs["templateParams"],
        );
      }
      case ProviderType.NODEMAILER: {
        const emailService = new NodeMailerEmailSender(configs);
        return await emailService.send(
          configs["from"],
          configs["to"],
          configs["subject"],
          configs["content"],
        );
      }
      case ProviderType.POSTMARK: {
        const emailService = new PostmarkEmailSender(configs);
        return await emailService.send(
          configs["from"],
          configs["to"],
          configs["subject"],
          configs["content"],
        );
      }
      case ProviderType.ALIYUN: {
        const smsService = new AliyunSmsSender(configs);
        return await smsService.send(
          configs["phone"],
          configs["templateId"],
          configs["signature"],
          configs["templateParams"],
        );
      }
      default:
        throw new BadRequestException({
          code: errCodes.VALIDATE_FAILED,
          message: `Unsupported provider type: ${sendTestMessageDto.providerType}`,
        });
    }
  }

  async restore(messageId: string) {
    const message = await this.MessageModel.findById(messageId);
    if (!message) {
      throw new NotFoundException({
        code: errCodes.MESSAGE_NOT_FOUND,
        message: `Message ${messageId} not found.`,
        details: [
          {
            field: "messageId",
            message: `Message ${messageId} not found.`,
          },
        ],
      });
    }
    if (!message?.deleteBy || !message?.deleteAt) {
      throw new PreconditionFailedException({
        code: errCodes.MESSAGE_CANNOT_RESTORE,
        message: `Message ${messageId} is not deleted and cannot be restored.`,
        details: [
          {
            field: "messageId",
            message: `Message ${messageId} is not in a deleted state.`,
          },
        ],
      });
    }
    return this.MessageModel.findByIdAndUpdate(
      messageId,
      {
        $unset: {
          deleteBy: 1,
          deleteAt: 1,
        },
      },
      { new: true },
    ).exec();
  }
}
