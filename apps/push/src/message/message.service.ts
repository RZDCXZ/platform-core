import { listUsers } from "@haivivi/auth-sdk-ts-fetch";
import { forwardRef, Inject, Injectable } from "@nestjs/common";
import {
  BadRequestException,
  NotFoundException,
  PreconditionFailedException,
} from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model } from "mongoose";

import { errCodes } from "src/common";
import { BaseDeleteDto } from "src/common/base-delete.dto";
import { DeliveryRecordService } from "src/delivery-record/delivery-record.service";
import { buildMongooseQuery } from "src/lib/mongoose-helper";
import { ProjectService } from "src/project/project.service";

import { CreateMessageDto } from "./dto/create-message.dto";
import { ListMessageQuery } from "./dto/list-message.dto";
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
    @Inject(forwardRef(() => DeliveryRecordService))
    private readonly deliveryRecordService: DeliveryRecordService,
    private readonly projectService: ProjectService,
  ) {}

  async checkParams(dto: CreateMessageDto | UpdateMessageDto) {
    if (dto.projectId) {
      const project = await this.projectService.get(dto.projectId);
      if (!project) {
        throw new BadRequestException({
          code: errCodes.PROJECT_NOT_FOUND,
          message: `Project ${dto.projectId} not found.`,
          details: [
            {
              field: "projectId",
              message: `Project ${dto.projectId} not found.`,
            },
          ],
        });
      }
    }
    if (dto.recipients?.userIds) {
      const users = await listUsers({ query: { id: dto.recipients.userIds } });
      const notFountUsers = dto.recipients?.userIds.filter(
        (id) => !users.data.find((user) => user.id === id),
      );
      if (notFountUsers.length > 0) {
        throw new BadRequestException({
          code: errCodes.USER_NOT_FOUND,
          message: `User ${notFountUsers.join(",")} not found.`,
          details: [
            {
              field: "recipients.userIds",
              message: `User ${notFountUsers.join(",")} not found.`,
            },
          ],
        });
      }
    }
  }

  async create(createDto: CreateMessageDto): Promise<MessageDocument> {
    await this.checkParams(createDto);
    const created = new this.MessageModel(createDto);
    return created.save();
  }

  count(query: ListMessageQuery): Promise<number> {
    const { filter } = buildMongooseQuery(query);
    return this.MessageModel.countDocuments(filter).exec();
  }

  list(query: ListMessageQuery): Promise<MessageDocument[]> {
    const { limit = 10, sort, offset = 0, filter } = buildMongooseQuery(query);
    return this.MessageModel.find(filter)
      .sort(sort)
      .skip(offset)
      .limit(limit)
      .exec();
  }

  get(messageId: string): Promise<MessageDocument | null> {
    return this.MessageModel.findById(messageId).exec();
  }

  async update(
    id: string,
    updateDto: UpdateMessageDto,
  ): Promise<MessageDocument | null> {
    await this.checkParams(updateDto);
    return this.MessageModel.findByIdAndUpdate(id, updateDto, {
      new: true,
    }).exec();
  }

  delete(id: string, deleteDto: BaseDeleteDto) {
    return this.MessageModel.findByIdAndUpdate(id, deleteDto).exec();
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
        $unset: { deleteBy: 1, deleteAt: 1 },
      },
      { new: true },
    ).exec();
  }

  async recall(messageId: string) {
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

    // 更新消息状态为已撤回
    message.status = MessageStatus.RECALLED;
    await message.save();

    // 使用DeliveryRecordService撤回所有相关投递记录
    await this.deliveryRecordService.recallByMessageId(messageId);

    return message;
  }
}
