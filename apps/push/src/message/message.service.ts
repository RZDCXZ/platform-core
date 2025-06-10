import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model } from "mongoose";

import { errCodes } from "src/common";
import { ProjectService } from "src/project/project.service";
import { RecipientService } from "src/recipient/recipient.service";

import { CreateMessageDto } from "./dto/create-message.dto";
import {
  ChannelType,
  Message,
  MessageDocument,
  MessageStatus,
} from "./entities/message.entity";

@Injectable()
export class MessageService {
  constructor(
    @InjectModel(Message.name)
    private readonly MessageModel: Model<MessageDocument>,
    private readonly projectService: ProjectService,
    private readonly recipientService: RecipientService,
  ) {}

  async create(createDto: CreateMessageDto): Promise<MessageDocument> {
    const projectId = createDto.projectId;

    // 1. 验证项目存在性
    const project = await this.projectService.get(projectId);
    if (!project) {
      throw new NotFoundException({
        code: errCodes.PROJECT_NOT_FOUND,
        message: `project ${projectId} not found.`,
        details: [
          {
            field: "projectId",
            message: `project ${projectId} not found.`,
          },
        ],
      });
    }

    // 2. 验证时间字段
    this.validateDates(createDto.expiresAt, createDto.scheduledAt);

    // 3. 验证渠道配置
    this.validateChannelConfig(createDto.channelConfig);

    // 4. 验证收件人是否属于该项目
    if (createDto.recipient?.length) {
      await this.validateRecipients(createDto.recipient, projectId);
    }

    // TODO: 5. 验证签名是否在项目供应商中存在

    // 6. 构造消息对象
    const messageData = {
      project: projectId,
      title: createDto.title,
      tags: createDto.tags,
      recipient: createDto.recipient,
      channelConfig: createDto.channelConfig,
      expiresAt: createDto.expiresAt,
      scheduledAt: createDto.scheduledAt,
      messageStatus: createDto.publish ? MessageStatus.PENDING : MessageStatus.DRAFT,
      statusSummary: {
        recipientCount: 0,
        sentCount: 0,
        deliveredCount: 0,
        readCount: 0,
        failedCount: 0,
      },
    };

    // TODO: 如果 publish 为 true，需要添加到发送队列

    const createdMessage = new this.MessageModel(messageData);
    return createdMessage.save();
  }

  private validateDates(expiresAt: Date, scheduledAt?: Date) {
    const now = new Date();

    // expiresAt 需要大于当前时间
    if (expiresAt <= now) {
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

    // 如果有 scheduledAt，需要大于当前时间
    if (scheduledAt && scheduledAt <= now) {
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

    // expiresAt 需要大于 scheduledAt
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
  }

  private validateChannelConfig(channelConfig: any[]) {
    for (const config of channelConfig) {
      const { channelType } = config;

      switch (channelType) {
        case ChannelType.SMS:
        case ChannelType.MKTSMS:
          if (!config.smsTemplateId || !config.signature) {
            throw new BadRequestException({
              code: errCodes.VALIDATE_FAILED,
              message: "smsTemplateId and signature are required for SMS channels",
              details: [
                {
                  field: "channelConfig",
                  message: "smsTemplateId and signature are required for SMS channels",
                },
              ],
            });
          }
          break;

        case ChannelType.EMAIL:
        case ChannelType.MKTEMAIL:
          if (!config.emailType || !config.content) {
            throw new BadRequestException({
              code: errCodes.VALIDATE_FAILED,
              message: "emailType and content are required for EMAIL channels",
              details: [
                {
                  field: "channelConfig",
                  message: "emailType and content are required for EMAIL channels",
                },
              ],
            });
          }
          break;

        default:
          throw new BadRequestException({
            code: errCodes.VALIDATE_FAILED,
            message: `Invalid channelType: ${channelType}`,
            details: [
              {
                field: "channelConfig",
                message: `Invalid channelType: ${channelType}`,
              },
            ],
          });
      }
    }
  }

  private async validateRecipients(recipientIds: string[], projectId: string) {
    // 验证所有收件人是否属于该项目
    for (const recipientId of recipientIds) {
      const recipient = await this.recipientService.get(recipientId);
      if (!recipient) {
        throw new BadRequestException({
          code: errCodes.VALIDATE_FAILED,
          message: `Recipient ${recipientId} not found`,
          details: [
            {
              field: "recipient",
              message: `Recipient ${recipientId} not found`,
            },
          ],
        });
      }

      // 假设 recipient 有 project 字段关联项目
      if (recipient.project.toString() !== projectId) {
        throw new BadRequestException({
          code: errCodes.VALIDATE_FAILED,
          message: `Recipient ${recipientId} does not belong to project ${projectId}`,
          details: [
            {
              field: "recipient",
              message: `Recipient ${recipientId} does not belong to project ${projectId}`,
            },
          ],
        });
      }
    }
  }

  async get(messageId: string): Promise<MessageDocument | null> {
    return this.MessageModel.findById(messageId).exec();
  }
} 