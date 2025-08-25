import { InjectQueue } from "@nestjs/bull";
import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
  PreconditionFailedException,
} from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Queue } from "bull";
import dayjs from "dayjs";
import { Model, Types } from "mongoose";

import { errCodes } from "src/common";
import { BaseDeleteDto } from "src/common/base-delete.dto";
import { ACTION_SEND_MESSAGE, JOB_SEND_MESSAGE } from "src/config/constants";
import { DeliveryRecordService } from "src/delivery-record/delivery-record.service";
import { CreateDeliveryRecordDto } from "src/delivery-record/dto/create-delivery-record.dto";
import { DeliveryRecordStatus } from "src/delivery-record/entities/delivery-record.entity";
import { DeviceService } from "src/device/device.service";
import { buildMongooseQuery } from "src/lib/mongoose-helper";
import {
  Provider,
  ProviderStatus,
  ProviderType,
} from "src/provider/entities/provider.entity";
import { ProviderService } from "src/provider/provider.service";
import { Recipient } from "src/recipient/entities/recipient.entity";
import { RecipientService } from "src/recipient/recipient.service";
import { SMSSignatureService } from "src/sms-signature/sms-signature.service";
import { SMSTemplateService } from "src/sms-template/sms-template.service";

import { CreateMessageDto } from "./dto/create-message.dto";
import { ListMessageDto } from "./dto/list-message.dto";
import { SendTestMessageDto } from "./dto/send-test-message.dto";
import { SuggestTagsDto } from "./dto/suggest-tags.dto";
import { UpdateMessageDto } from "./dto/update-message.dto";
import {
  ChannelType,
  Message,
  MessageChannelConfig,
  MessageDocument,
  MessageStatus,
  SmsMsgChannelConfigBase,
} from "./entities/message.entity";
import { JiguangAppSender } from "./integration/app/app-sender-jiguang";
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
    private readonly deviceService: DeviceService,
    @InjectQueue(JOB_SEND_MESSAGE)
    private readonly sendMessageQueue: Queue,
    private readonly smsSignatureService: SMSSignatureService,
  ) {}

  //根据用户语言偏好选择最匹配的渠道配置 返回匹配的配置，如果没有匹配则返回第一个配置
  selectChannelConfigByLanguage(
    channelType: ChannelType, //渠道类型
    userLanguages: string[] = [], //用户语言偏好列表，按优先级排序
    channelConfigs: MessageChannelConfig[], //该渠道类型的所有配置
  ): MessageChannelConfig | null {
    const typeConfigs = channelConfigs.filter(
      (config) => config.channelType === channelType,
    );

    if (typeConfigs.length === 0) {
      return null;
    }

    // 如果用户没有语言偏好，返回第一个配置
    if (userLanguages.length === 0) {
      return typeConfigs[0] || null;
    }

    // 按用户语言偏好优先级查找匹配的配置
    for (const lang of userLanguages) {
      const matchedConfig = typeConfigs.find(
        (config) => config.language === lang,
      );
      if (matchedConfig) {
        return matchedConfig;
      }
    }

    // 如果没有匹配的语言，返回该渠道类型的第一个配置
    return typeConfigs[0] || null;
  }

  /**
   * 检查渠道配置
   * @param projectId
   * @param messageChannelConfigs
   */
  async checkChannelConfig(
    projectId: string,
    messageChannelConfigs: MessageChannelConfig[],
  ) {
    // 验证每个渠道类型的每种语言配置不能重复
    const configKeys = new Set<string>();
    for (const config of messageChannelConfigs) {
      const configKey = `${config.channelType}-${config.language}`;
      if (configKeys.has(configKey)) {
        throw new ConflictException({
          code: errCodes.VALIDATE_FAILED,
          message: `Duplicate channel configuration found for ${config.channelType} with language ${config.language}. Each channel type can only have one configuration per language.`,
          details: [
            {
              field: "channelConfig",
              message: `Channel type ${config.channelType} with language ${config.language} already exists`,
            },
          ],
        });
      }
      configKeys.add(configKey);

      switch (config.channelType) {
        //使用短信时需要传递签名和模板ID
        case ChannelType.SMS:
        case ChannelType.MKTSMS: {
          const smsConifg = config as SmsMsgChannelConfigBase;
          //模版id是否属于项目
          const smsTemplate = await this.smstemplateService.get(
            smsConifg.smsTemplateId,
          );
          if (!smsTemplate || projectId !== smsTemplate.project.id) {
            throw new ConflictException({
              code: errCodes.SMS_TEMPLATE_NOT_BELONG_PROJECT,
              message: `SMS template "${smsConifg.smsTemplateId}" does not belong to the selected project or does not exist.`,
              details: [
                {
                  field: "smsTemplateId",
                  message: `SMS template "${smsConifg.smsTemplateId}" does not belong to the selected project or does not exist.`,
                },
              ],
            });
          }
          //  检查签名也属于该消息的所属项目/ 签名非删除状态 todo 签名名字是否为空
          const smsSignature = await this.smsSignatureService.get(
            smsConifg.signatureId,
          );
          if (!smsSignature || smsSignature?.deleteAt) {
            throw new ConflictException({
              code: errCodes.SMS_SIGNATURE_NOT_FOUND,
              message: `Signature "${smsConifg.signatureId}" does not exist or has been deleted.`,
              details: [
                {
                  field: "signature",
                  message: "Please select a valid signature.",
                },
              ],
            });
          }
          //签名名称是否存在
          if (!smsSignature.name) {
            throw new ConflictException({
              code: errCodes.SMS_SIGNATURE_NAME_NOT_FOUND,
              message: `Signature "${smsSignature.name}" does not exist or has been deleted.`,
              details: [
                {
                  field: "signatureName",
                  message: "Please select a valid signature.",
                },
              ],
            });
          }

          //签名和模板是否是同一个提供商
          if (smsSignature.provider?.id !== smsTemplate.provider.id) {
            throw new ConflictException({
              code: errCodes.SMS_SIGNATURE_PROVIDER_NOT_MATCH,
              message: `Signature "${smsConifg.signatureId}"'s provider does not match the template's provider.`,
              details: [
                {
                  field: "signature",
                  message: `Signature "${smsConifg.signatureId}"'s provider does not match the template's provider.`,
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
    // 只校验非INSITE类型的provider是否为null，INSITE类型允许为null
    const needProviderTypes = message.channelConfig
      .map((cfg) => cfg.channelType)
      .filter((type) => type !== ChannelType.INSITE);
    if (
      needProviderTypes.length > 0 &&
      needProviderTypes.some((type) => !providerMap.get(type))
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

      // 检查是否包含AppPush渠道
      const hasAppPush = message.channelConfig.some(
        (config) => config.channelType === ChannelType.APPPUSH,
      );

      if (hasAppPush) {
        throw new BadRequestException({
          code: errCodes.APPPUSH_RECIPIENT_INVALID,
          message:
            "Recipients cannot receive App push notifications. No provider found for user devices.",
          details: [
            {
              field: "recipient",
              message:
                "Please ensure recipients have registered devices with platform information and corresponding service providers are available",
            },
          ],
        });
      }

      throw new BadRequestException({
        code: errCodes.RECIPIENT_MISSING_CONTACT_INFO,
        message:
          "Recipients contact information is incomplete, cannot create message.",
        details: [
          {
            field: "recipient",
            message:
              "Some recipients are missing required contact information for the selected channels",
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

    // 按渠道类型分组，每个渠道类型只匹配一个Provider
    const channelTypeGroups = new Map<ChannelType, MessageChannelConfig[]>();

    // 将配置按渠道类型分组
    for (const config of messageChannelConfigs) {
      if (!channelTypeGroups.has(config.channelType)) {
        channelTypeGroups.set(config.channelType, []);
      }
      channelTypeGroups.get(config.channelType)!.push(config);
    }

    // 为每个渠道类型匹配Provider
    for (const [channelType, configs] of channelTypeGroups) {
      // 选择第一个配置来匹配Provider（因为同一渠道类型的不同语言配置通常使用相同的Provider）
      const config = configs[0];

      if (!config) continue;

      switch (config.channelType) {
        case ChannelType.SMS:
        case ChannelType.MKTSMS: {
          const smsConfig = config as SmsMsgChannelConfigBase;
          const provider = await this.providerService.getByTemplateId(
            smsConfig.channelType,
            smsConfig.smsTemplateId,
          );
          providerMap.set(channelType, provider);
          break;
        }
        case ChannelType.EMAIL:
        case ChannelType.MKTEMAIL: {
          const provider = await this.providerService.getByEmailType(
            config.channelType == ChannelType.EMAIL ? "email" : "marketEmail",
            projectId,
          );
          providerMap.set(channelType, provider);
          break;
        }
        case ChannelType.APPPUSH: {
          // 查找支持App推送的provider
          const providers = await this.providerService.list({
            channelType: [ChannelType.APPPUSH],
            project: projectId,
            status: ProviderStatus.ENABLED,
            withDeleted: false,
            _limit: 1,
          });
          const provider = providers.length > 0 ? providers[0] : null;
          providerMap.set(channelType, provider as Provider | null);
          break;
        }
        case ChannelType.INSITE: {
          // 应用内消息不需要特定的provider
          providerMap.set(channelType, null);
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

    // 获取所有可用的渠道类型
    const availableChannelTypes = new Set<ChannelType>();
    for (const channelType of providerMap.keys()) {
      availableChannelTypes.add(channelType);
    }

    for (const channelType of availableChannelTypes) {
      for (const recipient of recipients) {
        try {
          if (channelType === ChannelType.INSITE) {
            // INSITE类型不校验联系方式和provider
            deliveryRecords.push({
              status: DeliveryRecordStatus.PENDING,
              projectId: message.project.id,
              messageId: message.id,
              userId: recipient.userId,
              recipientId: recipient.id,
              providerId: "", // 必须为string，INSITE类型传空字符串
              channelType: channelType,
            });
            continue;
          }
          // 其它类型校验联系方式
          if (
            (channelType === ChannelType.EMAIL ||
              channelType === ChannelType.MKTEMAIL) &&
            !recipient.email
          )
            continue;
          if (
            (channelType === ChannelType.SMS ||
              channelType === ChannelType.MKTSMS) &&
            !recipient.phone
          )
            continue;

          // 根据用户语言偏好选择最匹配的配置
          const selectedConfig = this.selectChannelConfigByLanguage(
            channelType,
            recipient.lang || [],
            message.channelConfig,
          );
          if (!selectedConfig) continue;

          // 获取对应的provider
          let provider = providerMap.get(channelType);

          // 如果没有provider则跳过
          if (!provider) continue;

          // 对于AppPush，需要根据设备平台匹配提供商
          if (channelType === ChannelType.APPPUSH) {
            // 查找用户最近活跃的设备
            const userDevice =
              await this.deviceService.getMostActiveDeviceByUserId(
                recipient.userId,
                message.project.id,
              );

            // 如果用户没有设备或设备没有平台信息，跳过该投递记录
            if (!userDevice || !userDevice.platform) {
              continue;
            }

            // 先检查当前提供商是否支持用户的设备平台
            const isCurrentProviderSupported =
              this.providerService.isProviderSupportPlatform(
                provider,
                userDevice.platform,
              );

            // 如果当前提供商不支持该平台，重新匹配一个支持的提供商
            if (!isCurrentProviderSupported) {
              const platformSupportedProvider =
                await this.providerService.getAppPushProviderByPlatform(
                  message.project.id,
                  userDevice.platform,
                );

              // 如果找不到支持该平台的提供商，跳过该投递记录
              if (!platformSupportedProvider) {
                continue;
              }

              provider = platformSupportedProvider;
            }
          }

          //创建投递记录
          deliveryRecords.push({
            status: DeliveryRecordStatus.PENDING,
            projectId: message.project.id,
            messageId: message.id,
            userId: recipient.userId,
            recipientId: recipient.id,
            providerId: provider!.id,
            channelType: channelType,
          });
        } catch (error) {
          console.error(
            `create delivery record error: ${error} for recipient ${recipient.id} and channel ${channelType}`,
          );
          continue;
        }
      }
    }
    return deliveryRecords;
  }

  async create(createDto: CreateMessageDto): Promise<MessageDocument> {
    if (createDto.publish) {
      // channelConfig参数验证
      await this.checkChannelConfig(createDto.project, createDto.channelConfig);
      // 收件人检查
      await this.checkRecipient(createDto.project, createDto.recipient);
    }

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
      return this.publish(message);
    }
    return message;
  }

  async publish(message: MessageDocument): Promise<MessageDocument> {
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
    delete finalFilter.tags;
    const { channelTypes } = queryDto;
    if (Array.isArray(channelTypes) && channelTypes.length > 0) {
      finalFilter.channelConfig = {
        $elemMatch: {
          channelType: { $in: channelTypes },
        },
      };
    }
    const { tags } = queryDto;
    if (Array.isArray(tags) && tags.length > 0) {
      finalFilter.$and = [
        { tags: { $all: tags } }, // 包含所有指定的标签
        { tags: { $size: tags.length } }, // 且标签数量与指定数量一致
      ];
    } else if (tags && Array.isArray(tags) && tags.length === 0) {
      // 如果传入空数组，查找没有标签的文档
      finalFilter.tags = { $size: 0 };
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

    if (updateDto.publish) {
      // channelConfig参数验证
      await this.checkChannelConfig(
        updateDto.project ?? message.project.id,
        updateDto.channelConfig ?? message.channelConfig,
      );
      // 收件人检查
      await this.checkRecipient(
        updateDto.project ?? message.project.id,
        updateDto.recipient,
      );
    }

    // 处理 null 值转换为 $unset
    const updateData: any = { ...updateDto };
    const unsetData: any = {};

    // 检查需要清空的字段
    if (updateDto.scheduledAt === null) {
      delete updateData.scheduledAt;
      unsetData.scheduledAt = 1;
    }

    if (updateDto.expiresAt === null) {
      delete updateData.expiresAt;
      unsetData.expiresAt = 1;
    }

    // 构建更新操作
    const updateOperation: any = {
      ...updateData,
      messageStatus: updateDto.publish
        ? MessageStatus.PENDING
        : MessageStatus.DRAFT,
    };

    // 如果有需要 unset 的字段，添加 $unset 操作
    if (Object.keys(unsetData).length > 0) {
      updateOperation.$unset = unsetData;
    }

    const newMessage = await this.MessageModel.findByIdAndUpdate(
      messageId,
      updateOperation,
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
      return this.publish(newMessage);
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

    message.statusSummary =
      await this.deliveryRecordService.collectMessageStatusByMessageId(
        messageId,
      );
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
          configs["attachments"],
          configs["fromName"],
          configs["replyTo"],
        );
      }
      case ProviderType.POSTMARK: {
        const emailService = new PostmarkEmailSender(configs);
        return await emailService.send(
          configs["from"],
          configs["to"],
          configs["subject"],
          configs["content"],
          configs["attachments"],
          configs["fromName"],
          configs["replyTo"],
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
      case ProviderType.JIGUANG: {
        const appService = new JiguangAppSender(configs);
        return await appService.send(
          configs["recipient"],
          configs["title"],
          configs["content"],
          configs["badge"],
          configs["action"],
          configs["actionContent"],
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

  async countSuggestTags(queryDto: SuggestTagsDto): Promise<number> {
    const result = await this.MessageModel.aggregate([
      // 筛选指定项目的消息
      { $match: { project: new Types.ObjectId(queryDto.project) } },
      // 展开 tags 数组
      { $unwind: "$tags" },
      // 按 tag 分组
      { $group: { _id: "$tags" } },
      // 统计总数
      { $count: "total" },
    ]).exec();

    return result.length > 0 ? result[0].total : 0;
  }

  async suggestTags(queryDto: SuggestTagsDto): Promise<string[]> {
    const result = await this.MessageModel.aggregate([
      // 筛选指定项目的消息
      { $match: { project: new Types.ObjectId(queryDto.project) } },
      // 展开 tags 数组
      { $unwind: "$tags" },
      // 按 tag 分组，获取最后使用时间
      {
        $group: {
          _id: "$tags",
          lastUsedAt: { $max: "$createAt" },
        },
      },
      // 按最后使用时间倒序排列
      { $sort: { lastUsedAt: -1 } },
      // 条件性添加分页阶段
      ...(queryDto._offset ? [{ $skip: queryDto._offset }] : []),
      ...(queryDto._limit ? [{ $limit: queryDto._limit }] : []),
    ]).exec();

    return result.map((item) => item._id);
  }
}
