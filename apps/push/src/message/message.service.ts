import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model } from "mongoose";

import { errCodes } from "src/common";
import { ProjectService } from "src/project/project.service";
import { RecipientService } from "src/recipient/recipient.service";

import { CreateMessageDto } from "./dto/create-message.dto";
import { ListMessageDto } from "./dto/list-message.dto";
import { UpdateMessageDto } from "./dto/update-message.dto";
import {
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
    private readonly recipientService: RecipientService
  ) {}

  // 在MessageService中添加
  async onModuleInit() {
    // 创建collection和索引
    await this.MessageModel.createCollection();
    await this.MessageModel.syncIndexes();
    console.log("Message collection and indexes created");
  }

  async create(createDto: CreateMessageDto): Promise<MessageDocument> {
    const projectId = createDto.projectId;

    // 验证收件人是否属于该项目
    if (
      createDto.recipient &&
      Array.isArray(createDto.recipient) &&
      createDto.recipient.length > 0
    ) {
      const invalidRecipients: string[] = [];

      for (const recipientId of createDto.recipient) {
        try {
          const recipient = await this.recipientService.get(recipientId);
          if (!recipient) {
            invalidRecipients.push(recipientId);
          } else {
            // 处理 project 字段可能是字符串或被populate的对象
            let recipientProjectId: string;
            if (typeof recipient.project === "string") {
              recipientProjectId = recipient.project;
            } else if (
              recipient.project &&
              typeof recipient.project === "object"
            ) {
              // 如果是被populate的对象，尝试获取_id或id字段
              recipientProjectId =
                (recipient.project as any)._id?.toString() ||
                (recipient.project as any).id?.toString() ||
                recipient.project.toString();
            } else {
              recipientProjectId = String(recipient.project);
            }

            if (recipientProjectId !== projectId) {
              invalidRecipients.push(recipientId);
            }
          }
        } catch (error) {
          invalidRecipients.push(recipientId);
        }
      }

      if (invalidRecipients.length > 0) {
        throw new BadRequestException({
          code: errCodes.VALIDATE_FAILED,
          message: `Recipients ${invalidRecipients.join(
            ", "
          )} do not belong to project ${projectId}`,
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
      messageStatus: createDto.publish
        ? MessageStatus.PENDING
        : MessageStatus.DRAFT,
      jobId: createDto.publish
        ? `job_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
        : undefined,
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
    return this.MessageModel.findById(messageId).populate("project").exec();
  }

  async list(queryDto: ListMessageDto): Promise<MessageDocument[]> {
    const filter: any = {};

    // 项目ID过滤
    if (queryDto.projectId) {
      filter.project = queryDto.projectId;
    }

    // 标题过滤（模糊匹配）
    if (queryDto.title) {
      filter.title = { $regex: queryDto.title, $options: "i" };
    }

    // 标签过滤（包含任一标签）
    if (queryDto.tags && queryDto.tags.length > 0) {
      filter.tags = { $in: queryDto.tags };
    }

    // 渠道类型过滤（检查channelConfig中是否包含指定类型）
    if (queryDto.channelTypes && queryDto.channelTypes.length > 0) {
      filter.channelConfig = {
        $elemMatch: {
          channelType: { $in: queryDto.channelTypes },
        },
      };
    }

    // 消息状态过滤
    if (queryDto.messageStatus && queryDto.messageStatus.length > 0) {
      filter.messageStatus = { $in: queryDto.messageStatus };
    }

    // 过期时间范围过滤
    const expiresAtFilter: any = {};
    if (queryDto.expiresAt_gt) {
      expiresAtFilter.$gt = queryDto.expiresAt_gt;
    }
    if (queryDto.expiresAt_gte) {
      expiresAtFilter.$gte = queryDto.expiresAt_gte;
    }
    if (queryDto.expiresAt_lt) {
      expiresAtFilter.$lt = queryDto.expiresAt_lt;
    }
    if (queryDto.expiresAt_lte) {
      expiresAtFilter.$lte = queryDto.expiresAt_lte;
    }
    if (Object.keys(expiresAtFilter).length > 0) {
      filter.expiresAt = expiresAtFilter;
    }

    // 计划发送时间范围过滤
    const scheduledAtFilter: any = {};
    if (queryDto.scheduledAt_gt) {
      scheduledAtFilter.$gt = queryDto.scheduledAt_gt;
    }
    if (queryDto.scheduledAt_gte) {
      scheduledAtFilter.$gte = queryDto.scheduledAt_gte;
    }
    if (queryDto.scheduledAt_lt) {
      scheduledAtFilter.$lt = queryDto.scheduledAt_lt;
    }
    if (queryDto.scheduledAt_lte) {
      scheduledAtFilter.$lte = queryDto.scheduledAt_lte;
    }
    if (Object.keys(scheduledAtFilter).length > 0) {
      filter.scheduledAt = scheduledAtFilter;
    }

    return this.MessageModel.find(filter)
      .populate("project") // auto populate project
      .sort({ createAt: -1 }) // 按创建时间倒序
      .exec();
  }

  async delete(messageId: string): Promise<void> {
    // 首先查找消息
    const message = await this.MessageModel.findById(messageId).exec();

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
    await this.MessageModel.findByIdAndDelete(messageId).exec();
  }

  async send(messageId: string): Promise<MessageDocument> {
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

    // TODO: 实际的发送消息逻辑
    // 1. 根据channelConfig中的配置，选择对应的发送渠道
    // 2. 调用相应的发送服务（邮件、短信、推送等）
    // 3. 处理发送结果和状态更新
    // 4. 更新statusSummary中的统计信息

    // 暂时更新消息状态为SENDING
    message.messageStatus = MessageStatus.SENDING;
    message.updateAt = new Date();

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
    updateDto: UpdateMessageDto
  ): Promise<MessageDocument> {
    // 首先查找消息
    const message = await this.MessageModel.findById(messageId).exec();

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

    // 使用新项目ID或保持原项目ID
    let projectId: string;
    if (updateDto.projectId) {
      projectId = updateDto.projectId;
    } else {
      // 处理message.project可能被populate的情况
      if (typeof message.project === "string") {
        projectId = message.project;
      } else if (message.project && typeof message.project === "object") {
        projectId =
          (message.project as any)._id?.toString() ||
          (message.project as any).id?.toString() ||
          String(message.project);
      } else {
        projectId = String(message.project);
      }
    }

    // 验证收件人是否属于该项目（如果提供了收件人）
    if (
      updateDto.recipient &&
      Array.isArray(updateDto.recipient) &&
      updateDto.recipient.length > 0
    ) {
      const invalidRecipients: string[] = [];

      for (const recipientId of updateDto.recipient) {
        try {
          const recipient = await this.recipientService.get(recipientId);
          if (!recipient) {
            invalidRecipients.push(recipientId);
          } else {
            // 处理 project 字段可能是字符串或被populate的对象
            let recipientProjectId: string;
            if (typeof recipient.project === "string") {
              recipientProjectId = recipient.project;
            } else if (
              recipient.project &&
              typeof recipient.project === "object"
            ) {
              // 如果是被populate的对象，尝试获取_id或id字段
              recipientProjectId =
                (recipient.project as any)._id?.toString() ||
                (recipient.project as any).id?.toString() ||
                recipient.project.toString();
            } else {
              recipientProjectId = String(recipient.project);
            }

            if (recipientProjectId !== projectId) {
              invalidRecipients.push(recipientId);
            }
          }
        } catch (error) {
          invalidRecipients.push(recipientId);
        }
      }

      if (invalidRecipients.length > 0) {
        throw new BadRequestException({
          code: errCodes.VALIDATE_FAILED,
          message: `Recipients ${invalidRecipients.join(
            ", "
          )} do not belong to project ${projectId}`,
          details: invalidRecipients.map((recipientId) => ({
            field: "recipient",
            message: `Recipient ${recipientId} does not belong to project ${projectId}`,
          })),
        });
      }
    }

    // 更新消息字段（只更新提供的字段）
    if (updateDto.projectId !== undefined) {
      message.project = updateDto.projectId;
    }
    if (updateDto.title !== undefined) {
      message.title = updateDto.title;
    }
    if (updateDto.tags !== undefined) {
      message.tags = updateDto.tags;
    }
    if (updateDto.recipient !== undefined) {
      message.recipient = updateDto.recipient;
    }
    if (updateDto.channelConfig !== undefined) {
      message.channelConfig = updateDto.channelConfig;
    }
    if (updateDto.expiresAt !== undefined) {
      message.expiresAt = updateDto.expiresAt;
    }
    if (updateDto.scheduledAt !== undefined) {
      message.scheduledAt = updateDto.scheduledAt;
    }

    // 更新消息状态和相关字段
    message.messageStatus = updateDto.publish
      ? MessageStatus.PENDING
      : MessageStatus.DRAFT;
    message.jobId = updateDto.publish
      ? `job_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
      : undefined;
    message.updateAt = new Date();

    // 重置状态统计
    message.statusSummary = {
      recipientCount: 0,
      sentCount: 0,
      deliveredCount: 0,
      readCount: 0,
      failedCount: 0,
    };

    // TODO: 如果 publish 为 true，需要添加到发送队列

    return message.save();
  }
}
