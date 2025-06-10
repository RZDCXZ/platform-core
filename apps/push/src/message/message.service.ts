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

    // 在MessageService中添加
  async onModuleInit() {
    // 创建collection和索引
    await this.MessageModel.createCollection();
    await this.MessageModel.syncIndexes();
    console.log('Message collection and indexes created');
  }

  async create(createDto: CreateMessageDto): Promise<MessageDocument> {
    const projectId = createDto.projectId;

    // 验证收件人是否属于该项目
    if (createDto.recipient && Array.isArray(createDto.recipient) && createDto.recipient.length > 0) {
      const invalidRecipients: string[] = [];
      
      for (const recipientId of createDto.recipient) {
        try {
          const recipient = await this.recipientService.get(recipientId);
          if (!recipient) {
            invalidRecipients.push(recipientId);
          } else if (recipient.project?.toString() !== projectId) {
            invalidRecipients.push(recipientId);
          }
        } catch (error) {
          invalidRecipients.push(recipientId);
        }
      }

      if (invalidRecipients.length > 0) {
        throw new BadRequestException({
          code: errCodes.VALIDATE_FAILED,
          message: `Recipients ${invalidRecipients.join(', ')} do not belong to project ${projectId}`,
          details: invalidRecipients.map((recipientId) => ({
            field: "recipient",
            message: `Recipient ${recipientId} does not belong to project ${projectId}`,
          })),
        });
      }
    }

    // 构造消息对象
    const messageData = {
      project: projectId,
      title: createDto.title,
      tags: createDto.tags,
      recipient: createDto.recipient,
      channelConfig: createDto.channelConfig,
      expiresAt: createDto.expiresAt,
      scheduledAt: createDto.scheduledAt,
      messageStatus: createDto.publish ? MessageStatus.PENDING : MessageStatus.DRAFT,
      jobId: createDto.publish ? `job_${Date.now()}_${Math.random().toString(36).substr(2, 9)}` : undefined,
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

  async get(messageId: string): Promise<MessageDocument | null> {
    return this.MessageModel.findById(messageId).exec();
  }
} 