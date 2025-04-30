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
import { ObjectId } from "mongodb";
import { Model } from "mongoose";

import { ChannelService } from "src/channel/channel.service";
import { errCodes } from "src/common";
import { BaseDeleteDto } from "src/common/base-delete.dto";
import { changeProjectDto } from "src/common/change-project-dto";
import { DeliveryRecordService } from "src/delivery-record/delivery-record.service";
import { CreateDeliveryRecordDto } from "src/delivery-record/dto/create-delivery-record.dto";
import { DeliveryStatus } from "src/delivery-record/entities/delivery-record.entity";
import { buildMongooseQuery } from "src/lib/mongoose-helper";
import { ProjectService } from "src/project/project.service";
import { SMSTemplateService } from "src/sms-template/sms-template.service";

import { CreateMessageDto } from "./dto/create-message.dto";
import { ListMessageQuery } from "./dto/list-message.dto";
import { UpdateMessageDto } from "./dto/update-message.dto";
import {
  Message,
  MessageChannel,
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
            (item) => {
              return {
                ...item,
                template: item.templateId,
              };
            },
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
    private readonly projectService: ProjectService,
    private readonly channelService: ChannelService,
    private readonly smsTemplateService: SMSTemplateService,
  ) {}

  async checkParams(dto: CreateMessageDto | UpdateMessageDto, id?: string) {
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

    let projectId = dto.projectId;
    if (id && !projectId) {
      const message = await this.get(id);
      projectId = message?.project.id;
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

  async send(messageId: string) {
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
    const {
      project: { id: projectId },
      scheduledAt,
      expiresAt,
      status,
    } = message;
    if (status !== MessageStatus.DRAFT) {
      throw new BadRequestException({
        code: errCodes.MESSAGE_STATUS_NOT_DRAFT,
        message: `Message ${messageId} status is not in draft.`,
        details: [
          {
            field: "messageId",
            message: `Message ${messageId} status is not in draft.`,
          },
        ],
      });
    }

    const project = await this.projectService.get(projectId);
    if (!project) {
      throw new NotFoundException({
        code: errCodes.PROJECT_NOT_FOUND,
        message: `Project ${projectId} not found.`,
        details: [
          {
            message: `Project ${projectId} not found.`,
          },
        ],
      });
    }

    // 所属项目不能是已删除项目
    if (project?.deleteAt) {
      throw new BadRequestException({
        code: errCodes.PROJECT_DELETED,
        message: `Project ${projectId} is deleted`,
        details: [
          {
            message: `Project ${projectId} is deleted`,
          },
        ],
      });
    }

    // 过期时间需要在计划发送时间之后
    if (expiresAt && dayjs(expiresAt).isBefore(scheduledAt || dayjs())) {
      throw new BadRequestException({
        code: errCodes.MESSAGE_EXPIRES_BEFORE_SCHEDULED,
        message: `Message ${messageId} expiresAt before scheduledAt`,
        details: [
          {
            field: "messageId",
            message: `Message ${messageId} expiresAt before scheduledAt`,
          },
        ],
      });
    }

    // 计划发送时间需要在当前时间之后
    if (scheduledAt && dayjs(scheduledAt).isBefore(dayjs())) {
      throw new BadRequestException({
        code: errCodes.MESSAGE_SCHEDULED_BEFORE_NOW,
        message: `Message ${messageId} scheduledAt before now`,
        details: [
          {
            field: "messageId",
            message: `Message ${messageId} scheduledAt before now`,
          },
        ],
      });
    }

    const contents = message.toObject().contents;
    const batchSize = 1000;
    let page = 1;
    // 暂时采用user全量数据
    let users = await listUsers({
      query: { _limit: batchSize, _offset: (page - 1) * batchSize },
    });

    while (users.data.length > 0) {
      const deliveryRecordsData: CreateDeliveryRecordDto[] = [];
      for (const user of users.data) {
        contents &&
          Object.keys(contents).forEach((key) => {
            if (contents[key]) {
              deliveryRecordsData.push({
                status: DeliveryStatus.PENDING,
                projectId,
                messageId,
                userId: user.id,
                // 由于现在使用的是全量userId，不一定有对应的recipient，暂时随机
                recipientId: new ObjectId().toString(),
                channel: toUpperSnakeCase(key) as MessageChannel,
                language: contents[key].languageItems[0].languageCode,
                contents: {
                  [key]: {
                    ...contents[key].languageItems[0],
                    channel: contents[key].channel.id,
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
      users = await listUsers({
        query: { _limit: batchSize, _offset: (page - 1) * batchSize },
      });
    }

    return this.MessageModel.findByIdAndUpdate(
      messageId,
      {
        status: MessageStatus.PENDING,
        scheduledAt: scheduledAt || new Date(),
      },
      { new: true },
    ).exec();
  }
}
