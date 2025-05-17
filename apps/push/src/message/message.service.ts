import { listUsers } from "@haivivi/auth-sdk-ts-fetch";
import {
  BadRequestException,
  forwardRef,
  Inject,
  Injectable,
  NotFoundException,
  PreconditionFailedException,
} from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import dayjs from "@repo/ts-utils/dayjs";
import { toUpperSnakeCase } from "@repo/ts-utils/helpers";
import { Model } from "mongoose";

import { ChannelService } from "src/channel/channel.service";
import { errCodes } from "src/common";
import { BaseDeleteDto } from "src/common/base-delete.dto";
import { changeProjectDto } from "src/common/change-project-dto";
import { DeliveryRecordService } from "src/delivery-record/delivery-record.service";
import { buildMongooseQuery } from "src/lib/mongoose-helper";
import { SMSTemplateService } from "src/sms-template/sms-template.service";

import { CreateMessageDto } from "./dto/create-message.dto";
import { ListMessageQuery } from "./dto/list-message.dto";
import { UpdateMessageDto } from "./dto/update-message.dto";
import {
  Message,
  MessageDocument,
  MessageStatus,
} from "./entities/message.entity";

const changeDto = (dto: CreateMessageDto | UpdateMessageDto) => {
  const { contents, ...rest } = dto;
  return {
    ...changeProjectDto(rest),
    ...(contents && {
      contents: Object.keys(contents).reduce((acc, key) => {
        if (!contents[key]) {
          return acc;
        }
        if (key === "sms") {
          contents[key]!.languageItems = contents[key]!.languageItems.map(
            (item) => ({
              ...item,
              template: item.templateId,
            }),
          );
        }
        return {
          ...acc,
          [key]: contents[key] && {
            ...contents[key],
            channel: contents[key].channelId,
          },
        };
      }, {}),
    }),
  };
};
@Injectable()
export class MessageService {
  constructor(
    @InjectModel(Message.name)
    private readonly MessageModel: Model<MessageDocument>,
    @Inject(forwardRef(() => DeliveryRecordService))
    private readonly deliveryRecordService: DeliveryRecordService,
    private readonly channelService: ChannelService,
    private readonly smsTemplateService: SMSTemplateService,
  ) {}

  async checkParams(dto: CreateMessageDto | UpdateMessageDto, id?: string) {
    let projectId = dto.projectId;
    if (id && !projectId) {
      const message = await this.get(id);
      projectId = message?.project.id;
    }

    if (dto.recipients?.userIds) {
      const users = await listUsers({
        query: {
          id: dto.recipients.userIds,
          _limit: dto.recipients.userIds.length,
        },
      });
      const notFountUsers = dto.recipients?.userIds.filter(
        (id) => !users.data.find((user) => user.id === id),
      );
      if (notFountUsers.length > 0) {
        throw new BadRequestException({
          code: errCodes.USER_NOT_FOUND,
          message: `User ${notFountUsers.join(",")} not found.`,
          details: [
            {
              field: "recipients",
              message: `User ${notFountUsers.join(",")} not found.`,
            },
          ],
        });
      }
    }

    if (dto.contents) {
      for (const key of Object.keys(dto.contents)) {
        if (!dto.contents[key]) {
          continue;
        }
        const { channelId, languageItems } = dto.contents[key];
        const channel = await this.channelService.get(channelId);
        if (!channel) {
          throw new BadRequestException({
            code: errCodes.CHANNEL_NOT_FOUND,
            message: `Channel ${channelId} not found.`,
            details: [
              {
                field: `contents.${key}.channelId`,
                message: `Channel ${channelId} not found.`,
              },
            ],
          });
        }

        if (channel.project.id !== projectId) {
          throw new BadRequestException({
            code: errCodes.PROJECT_NOT_MATCH,
            message: `Channel(channelId: ${channelId})'s projectId ${channel.project.id} is not match with message's projectId ${projectId}`,
            details: [
              {
                field: `contents.${key}.channelId`,
                message: `Channel(channelId: ${channelId})'s projectId ${channel.project.id} is not match with message's projectId ${projectId}`,
              },
            ],
          });
        }

        if (channel.type.toString() !== toUpperSnakeCase(key)) {
          throw new BadRequestException({
            code: errCodes.CHANNEL_TYPE_NOT_MATCH,
            message: `Channel type ${channel.type} not match with message content type ${key}`,
            details: [
              {
                field: `contents.${key}.channelId`,
                message: `Channel type ${channel.type} not match with message content type ${key}`,
              },
            ],
          });
        }
        if (key === "sms") {
          const templateIds = languageItems.map((item) => item.templateId!);
          const templates = await this.smsTemplateService.list({
            id: templateIds,
            _limit: templateIds.length,
          });

          if (templates.length !== templateIds.length) {
            throw new BadRequestException({
              code: errCodes.SMS_TEMPLATE_NOT_FOUND,
              message: `SMS template ${templateIds.join(",")} not found.`,
              details: [
                {
                  field: `contents.${key}.languageItems.templateId`,
                  message: `SMS template ${templateIds.join(",")} not found.`,
                },
              ],
            });
          }
          for (const template of templates) {
            if (template.project.id !== projectId) {
              throw new BadRequestException({
                code: errCodes.PROJECT_NOT_MATCH,
                message: `SMSTemplate(templateId: ${template.id})'s projectId ${template.project.id} is not match with message's projectId ${projectId}`,
                details: [
                  {
                    field: `contents.${key}.languageItems.templateId`,
                    message: `SMSTemplate(templateId: ${template.id})'s projectId ${template.project.id} is not match with message's projectId ${projectId}`,
                  },
                ],
              });
            }
          }
        }
      }
    }
  }

  async create(createDto: CreateMessageDto): Promise<MessageDocument> {
    await this.checkParams(createDto);
    const created = new this.MessageModel(changeDto(createDto));
    return created.save();
  }

  count(query: ListMessageQuery): Promise<number> {
    const { filter } = buildMongooseQuery(changeProjectDto(query));
    return this.MessageModel.countDocuments(filter).exec();
  }

  list(query: ListMessageQuery): Promise<MessageDocument[]> {
    const {
      limit = 10,
      sort,
      offset = 0,
      filter,
    } = buildMongooseQuery(changeProjectDto(query));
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
    await this.checkParams(updateDto, id);
    return this.MessageModel.findByIdAndUpdate(id, changeDto(updateDto), {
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
        $unset: {
          deleteBy: 1,
          deleteAt: 1,
        },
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

    // 使用DeliveryRecordService撤回所有相关投递记录
    await this.deliveryRecordService.recallByMessageId(messageId);

    // 更新消息状态为已撤回
    return this.MessageModel.findByIdAndUpdate(
      messageId,
      { status: MessageStatus.RECALLED },
      {
        new: true,
      },
    ).exec();
  }

  async publish(message: MessageDocument): Promise<MessageDocument | null> {
    const { project, scheduledAt, expiresAt, status } = message;
    if (status !== MessageStatus.DRAFT) {
      throw new BadRequestException({
        code: errCodes.MESSAGE_STATUS_NOT_DRAFT,
        message: `Message ${message.id} status is not in draft.`,
        details: [
          {
            field: "messageId",
            message: `Message ${message.id} status is not in draft.`,
          },
        ],
      });
    }

    // 所属项目不能是已删除项目
    if (project?.deleteAt) {
      throw new BadRequestException({
        code: errCodes.PROJECT_DELETED,
        message: `Project ${project.id} is deleted`,
        details: [
          {
            field: "projectId",
            message: `Project ${project.id} is deleted`,
          },
        ],
      });
    }

    // 过期时间需要在计划发送时间之后
    if (expiresAt && dayjs(expiresAt).isBefore(scheduledAt || dayjs())) {
      throw new BadRequestException({
        code: errCodes.MESSAGE_EXPIRES_BEFORE_SCHEDULED,
        message: `Message ${message.id} expiresAt before scheduledAt`,
        details: [
          {
            field: "expiresAt",
            message: `Message ${message.id} expiresAt before scheduledAt`,
          },
        ],
      });
    }

    // 计划发送时间需要在当前时间之后
    if (scheduledAt && dayjs(scheduledAt).isBefore(dayjs())) {
      throw new BadRequestException({
        code: errCodes.MESSAGE_SCHEDULED_BEFORE_NOW,
        message: `Message ${message.id} scheduledAt before now`,
        details: [
          {
            field: "scheduledAt",
            message: `Message ${message.id} scheduledAt before now`,
          },
        ],
      });
    }

    return this.MessageModel.findByIdAndUpdate(
      message.id,
      {
        status: MessageStatus.PENDING,
        scheduledAt: scheduledAt || new Date(),
      },
      { new: true },
    ).exec();
  }
}
