// import { getUser } from "@haivivi/auth-sdk-ts-fetch";
import {
  BadRequestException,
  ConflictException,
  forwardRef,
  // HttpStatus,
  Inject,
  Injectable,
  Logger,
  NotFoundException,
  PreconditionFailedException,
} from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import dayjs from "@repo/ts-utils/dayjs";
import { Model } from "mongoose";

import { errCodes } from "src/common";
import { BaseDeleteDto } from "src/common/base-delete.dto";
import { buildMongooseQuery } from "src/lib/mongoose-helper";
import { MessageService } from "src/message/message.service";
import { ProviderService } from "src/provider/provider.service";
import { RecipientService } from "src/recipient/recipient.service";

import {
  BatchUpdateDeliveryRecordDto,
  BatchUpdateDeliveryRecordFilter,
} from "./dto/batch-update-delivery-record.dto";
import { CreateDeliveryRecordDto } from "./dto/create-delivery-record.dto";
import { ListDeliveryRecordQuery } from "./dto/list-delivery-record.dto";
import { PostmarkWebhookDto } from "./dto/postmark-webhook.dto";
import { UpdateDeliveryRecordDto } from "./dto/update-delivery-record.dto";
import {
  DeliveryRecord,
  DeliveryRecordDocument,
  DeliveryRecordStatus,
} from "./entities/delivery-record.entity";

const changeDto = (dto: CreateDeliveryRecordDto | UpdateDeliveryRecordDto) => {
  const { projectId, messageId, recipientId, providerId, ...rest } = dto;
  return {
    project: projectId,
    message: messageId,
    recipient: recipientId,
    provider: providerId,
    ...rest,
  };
};

const buildSortStage = (sort?: string): Record<string, 1 | -1> => {
  if (!sort) {
    return { createAt: -1, updateAt: -1 };
  }
  const stage: Record<string, 1 | -1> = {};
  const sortParams = sort.split(" ");
  for (const param of sortParams) {
    const key = param.startsWith("-") ? param.slice(1) : param;
    const num = param.startsWith("-") ? -1 : 1;
    stage[key] = num;
  }
  return stage;
};

@Injectable()
export class DeliveryRecordService {
  constructor(
    @InjectModel(DeliveryRecord.name)
    private readonly DeliveryRecordModel: Model<DeliveryRecordDocument>,
    private readonly providerService: ProviderService,
    @Inject(forwardRef(() => MessageService))
    private readonly messageService: MessageService,
    private readonly recipientService: RecipientService,
  ) {}
  private readonly logger = new Logger(DeliveryRecordService.name);
  async checkParams(
    dto: CreateDeliveryRecordDto | UpdateDeliveryRecordDto,
    id?: string,
  ) {
    let projectId = dto.projectId;
    if (id && !projectId) {
      const deliveryRecord = await this.get(id);
      projectId = deliveryRecord?.project.id;
    }

    if (dto.messageId) {
      const message = await this.messageService.get(dto.messageId);
      if (!message) {
        throw new NotFoundException({
          code: errCodes.MESSAGE_NOT_FOUND,
          message: `Message ${dto.messageId} not found.`,
          details: [
            {
              field: "messageId",
              message: `Message ${dto.messageId} not found.`,
            },
          ],
        });
      }

      if ((message.project as any).id !== projectId) {
        throw new NotFoundException({
          code: errCodes.PROJECT_NOT_MATCH,
          message: `Message(messageId: ${message.id})'s projectId ${(message.project as any).id} not match with deliveryRecord's projectId ${projectId}.`,
          details: [
            {
              field: "messageId",
              message: `Message(messageId: ${message.id})'s projectId ${(message.project as any).id} not match with deliveryRecord's projectId ${projectId}.`,
            },
          ],
        });
      }
    }

    // if (dto.userId) {
    //   const user = await getUser({ path: { userId: dto.userId } });
    //   if (user.response.status !== HttpStatus.OK) {
    //     throw new NotFoundException({
    //       code: errCodes.USER_NOT_FOUND,
    //       message: `User ${dto.userId} not found.`,
    //       details: [
    //         {
    //           field: "userId",
    //           message: `User ${dto.userId} not found.`,
    //         },
    //       ],
    //     });
    //   }

    //   const recipient = await this.recipientService.get(`userId:${dto.userId}`);
    //   if (!recipient) {
    //     throw new BadRequestException({
    //       code: errCodes.RECIPIENT_NOT_FOUND,
    //       message: `Recipient with userId:${dto.userId} not found.`,
    //       details: [
    //         {
    //           field: "userId",
    //           message: `Recipient with userId:${dto.userId} not found.`,
    //         },
    //       ],
    //     });
    //   }

    //   if (recipient.project.id !== projectId) {
    //     throw new BadRequestException({
    //       code: errCodes.PROJECT_NOT_MATCH,
    //       message: `Recipient(recipientId: ${recipient.id}, userId: ${dto.userId})'s projectId ${recipient.project.id} not match with deliveryRecord's projectId ${projectId}`,
    //       details: [
    //         {
    //           field: "userId",
    //           message: `Recipient(recipientId: ${recipient.id}, userId: ${dto.userId})'s projectId ${recipient.project.id} not match with deliveryRecord's projectId ${projectId}`,
    //         },
    //       ],
    //     });
    //   }

    //   if (recipient.id !== dto.recipientId) {
    //     throw new BadRequestException({
    //       code: errCodes.RECIPIENT_NOT_MATCH,
    //       message: `Recipient ${recipient.id} not match with deliveryRecord's recipientId ${dto.recipientId}`,
    //       details: [
    //         {
    //           field: "userId",
    //           message: `Recipient ${recipient.id} not match with deliveryRecord's recipientId ${dto.recipientId}`,
    //         },
    //       ],
    //     });
    //   }
    // }

    if (dto.providerId) {
      const provider = await this.providerService.get(dto.providerId);
      if (!provider) {
        throw new NotFoundException({
          code: errCodes.PROVIDER_NOT_FOUND,
          message: `Provider ${dto.providerId} not found.`,
          details: [
            {
              field: "providerId",
              message: `Provider ${dto.providerId} not found.`,
            },
          ],
        });
      }

      if (projectId !== provider.project.id) {
        throw new BadRequestException({
          code: errCodes.PROJECT_NOT_MATCH,
          message: `Provider(providerId: ${provider.id})'s projectId ${provider.project.id} is not match with deliveryRecord's projectId ${projectId}`,
          details: [
            {
              field: "providerId",
              message: `Provider(providerId: ${provider.id})'s projectId ${provider.project.id} is not match with deliveryRecord's projectId ${projectId}`,
            },
          ],
        });
      }
    }

    if (dto.recipientId) {
      const recipient = await this.recipientService.get(dto.recipientId);
      if (!recipient) {
        throw new NotFoundException({
          code: errCodes.RECIPIENT_NOT_FOUND,
          message: `Recipient ${dto.recipientId} not found.`,
          details: [
            {
              field: "recipientId",
              message: `Recipient ${dto.recipientId} not found.`,
            },
          ],
        });
      }

      if (recipient.project.id !== projectId) {
        throw new BadRequestException({
          code: errCodes.PROJECT_NOT_MATCH,
          message: `Recipient(recipientId: ${recipient.id})'s projectId ${recipient.project.id} not match with deliveryRecord's projectId ${projectId}`,
          details: [
            {
              field: "userId",
              message: `Recipient(recipientId: ${recipient.id})'s projectId ${recipient.project.id} not match with deliveryRecord's projectId ${projectId}`,
            },
          ],
        });
      }
    }
  }

  async create(
    createDto: CreateDeliveryRecordDto,
  ): Promise<DeliveryRecordDocument> {
    await this.checkParams(createDto);
    const created = new this.DeliveryRecordModel(changeDto(createDto));
    return created.save();
  }

  count(query: ListDeliveryRecordQuery): Promise<number> {
    if (query.title_like || query.tags) {
      return this.countByAggregate(query);
    }
    const { filter } = buildMongooseQuery(query);
    return this.DeliveryRecordModel.countDocuments(filter).exec();
  }

  countByAggregate(query: ListDeliveryRecordQuery): Promise<number> {
    const { filter } = buildMongooseQuery(query);
    const { tags, title, ...rest } = filter;
    const count = this.DeliveryRecordModel.aggregate([
      {
        $lookup: {
          from: "push_messages",
          let: { msgId: { $toObjectId: "$message" } },
          pipeline: [{ $match: { $expr: { $eq: ["$_id", "$$msgId"] } } }],
          as: "m",
        },
      },
      {
        $unwind: {
          path: "$m",
        },
      },
      {
        $match: {
          ...rest,
          ...(title && { "m.title": title }),
          ...(tags && { "m.tags": tags }),
        },
      },
      { $count: "total" },
    ]).then((res) => {
      return res?.[0]?.total ?? 0;
    });
    return count;
  }

  list(query: ListDeliveryRecordQuery): Promise<DeliveryRecordDocument[]> {
    if (query.title_like || query.tags) {
      return this.aggregate(query);
    }
    const { limit = 20, sort, offset = 0, filter } = buildMongooseQuery(query);
    return this.DeliveryRecordModel.find(filter)
      .sort(sort)
      .skip(offset)
      .limit(limit)
      .exec();
  }

  aggregate(query: ListDeliveryRecordQuery): Promise<DeliveryRecordDocument[]> {
    const { limit = 20, sort, offset = 0, filter } = buildMongooseQuery(query);
    const { tags, title, ...rest } = filter;
    return this.DeliveryRecordModel.aggregate([
      {
        $lookup: {
          from: "push_messages",
          let: { msgId: { $toObjectId: "$message" } },
          pipeline: [{ $match: { $expr: { $eq: ["$_id", "$$msgId"] } } }],
          as: "m",
        },
      },
      {
        $unwind: {
          path: "$m",
        },
      },
      // 用 m 替换 message 保证输出格式仍然是 DeliveryRecordDocument
      {
        $set: { message: "$m" },
      },
      // 移除 m
      {
        $unset: "m",
      },
      {
        $match: {
          ...rest,
          ...(title && { "message.title": title }),
          ...(tags && { "message.tags": tags }),
        },
      },
      { $sort: buildSortStage(sort) },
      { $skip: offset },
      { $limit: limit },
    ]).exec();
  }

  get(deliveryRecordId: string): Promise<DeliveryRecordDocument | null> {
    return this.DeliveryRecordModel.findById(deliveryRecordId).exec();
  }

  async update(
    id: string,
    updateDto: UpdateDeliveryRecordDto,
  ): Promise<DeliveryRecordDocument | null> {
    await this.checkParams(updateDto, id);
    return this.DeliveryRecordModel.findByIdAndUpdate(
      id,
      changeDto(updateDto),
      {
        new: true,
      },
    ).exec();
  }

  delete(id: string, deleteDto: BaseDeleteDto) {
    return this.DeliveryRecordModel.findByIdAndUpdate(id, deleteDto).exec();
  }

  async restore(deliveryRecordId: string) {
    const deliveryRecord =
      await this.DeliveryRecordModel.findById(deliveryRecordId);
    if (!deliveryRecord) {
      throw new NotFoundException({
        code: errCodes.DELIVERY_RECORD_NOT_FOUND,
        message: `DeliveryRecord ${deliveryRecordId} not found.`,
        details: [
          {
            field: "deliveryRecordId",
            message: `DeliveryRecord ${deliveryRecordId} not found.`,
          },
        ],
      });
    }
    if (!deliveryRecord?.deleteBy || !deliveryRecord?.deleteAt) {
      throw new PreconditionFailedException({
        code: errCodes.DELIVERY_RECORD_CANNOT_RESTORE,
        message: `DeliveryRecord ${deliveryRecordId} is not deleted and cannot be restored.`,
        details: [
          {
            field: "deliveryRecordId",
            message: `DeliveryRecord ${deliveryRecordId} is not in a deleted state.`,
          },
        ],
      });
    }
    return this.DeliveryRecordModel.findByIdAndUpdate(
      deliveryRecordId,
      {
        $unset: {
          deleteBy: 1,
          deleteAt: 1,
        },
      },
      { new: true },
    ).exec();
  }

  async recall(deliveryRecordId: string) {
    const deliveryRecord =
      await this.DeliveryRecordModel.findById(deliveryRecordId);
    if (!deliveryRecord) {
      throw new NotFoundException({
        code: errCodes.DELIVERYRECORD_NOT_FOUND,
        message: `DeliveryRecord ${deliveryRecordId} not found.`,
        details: [
          {
            field: "deliveryRecordId",
            message: `DeliveryRecord ${deliveryRecordId} not found.`,
          },
        ],
      });
    }

    if (deliveryRecord.status !== DeliveryRecordStatus.SENDING) {
      throw new ConflictException({
        code: errCodes.DELIVERYRECORD_STATUS_INVALID,
        message: `DeliveryRecord ${deliveryRecordId} status is ${deliveryRecord.status}, only SENDING status can be recalled.`,
        details: [
          {
            field: "status",
            message: `DeliveryRecord status must be SENDING to recall, current status is ${deliveryRecord.status}.`,
          },
        ],
      });
    }

    // TODO: Implement actual recall logic
    // 更新投递记录状态为已撤回
    return this.DeliveryRecordModel.findByIdAndUpdate(
      deliveryRecordId,
      { status: DeliveryRecordStatus.REVOKED },
      {
        new: true,
      },
    ).exec();
  }

  async recallByMessageId(messageId: string) {
    // 更新此消息的所有投递记录状态为已撤回
    const result = await this.DeliveryRecordModel.updateMany(
      { message: messageId },
      { $set: { status: DeliveryRecordStatus.REVOKED } },
    );
    return result;
  }

  async batchCreate(dto: CreateDeliveryRecordDto[]) {
    await this.DeliveryRecordModel.insertMany(dto.map((v) => changeDto(v)));
  }

  async batchUpdateDeliveryRecord(
    filter: BatchUpdateDeliveryRecordFilter,
    dto: BatchUpdateDeliveryRecordDto,
  ) {
    await this.DeliveryRecordModel.updateMany(filter, dto);
  }

  async send(deliveryRecordId: string) {
    return this.DeliveryRecordModel.findByIdAndUpdate(
      deliveryRecordId,
      {
        status: DeliveryRecordStatus.SENDING,
      },
      { new: true },
    ).exec();
  }

  async retry(deliveryRecordId: string) {
    const deliveryRecord =
      await this.DeliveryRecordModel.findById(deliveryRecordId);

    if (!deliveryRecord) {
      throw new NotFoundException({
        code: errCodes.DELIVERYRECORD_NOT_FOUND,
        message: `DeliveryRecord ${deliveryRecordId} not found.`,
        details: [
          {
            field: "deliveryRecordId",
            message: `DeliveryRecord ${deliveryRecordId} not found.`,
          },
        ],
      });
    }

    if (deliveryRecord.status !== DeliveryRecordStatus.FAILED) {
      throw new ConflictException({
        code: errCodes.DELIVERYRECORD_STATUS_INVALID,
        message: `DeliveryRecord ${deliveryRecordId} status is ${deliveryRecord.status}, only FAILED status can be retried.`,
        details: [
          {
            field: "status",
            message: `DeliveryRecord status must be FAILED to retry, current status is ${deliveryRecord.status}.`,
          },
        ],
      });
    }

    // TODO: Implement actual retry sending logic
    // Reset retry count and update status to PENDING
    return this.DeliveryRecordModel.findByIdAndUpdate(
      deliveryRecordId,
      {
        status: DeliveryRecordStatus.PENDING,
        retryCount: (deliveryRecord.retryCount || 0) + 1,
        retryAt: new Date(),
      },
      { new: true },
    ).exec();
  }

  /**
   * 统计指定消息的投递状态
   */
  async collectMessageStatusByMessageId(messageId: string) {
    const pipeline = [
      // 1. 只筛选本消息的所有投递记录
      { $match: { message: messageId } },
      // 2. 按收件人分组，收集该收件人所有渠道的状态
      {
        $group: {
          _id: "$recipient",
          statuses: { $addToSet: "$status" },
        },
      },
      // 3. 计算每个收件人是否属于sent/delivered/read/failed
      {
        $project: {
          statuses: 1,
          // sent: 任一渠道为SENT/DELIVERED/READ
          sent: {
            $anyElementTrue: [
              {
                $map: {
                  input: [
                    DeliveryRecordStatus.SENT,
                    DeliveryRecordStatus.DELIVERED,
                    DeliveryRecordStatus.READ,
                  ],
                  as: "s",
                  in: { $in: ["$$s", "$statuses"] },
                },
              },
            ],
          },
          // delivered: 任一渠道为DELIVERED/READ
          delivered: {
            $anyElementTrue: [
              {
                $map: {
                  input: [
                    DeliveryRecordStatus.DELIVERED,
                    DeliveryRecordStatus.READ,
                  ],
                  as: "s",
                  in: { $in: ["$$s", "$statuses"] },
                },
              },
            ],
          },
          // read: 任一渠道为READ
          read: { $in: [DeliveryRecordStatus.READ, "$statuses"] },
          // failed: 所有渠道都FAILED/EXPIRED/REVOKED
          failed: {
            $setIsSubset: [
              "$statuses",
              [
                DeliveryRecordStatus.FAILED,
                DeliveryRecordStatus.EXPIRED,
                DeliveryRecordStatus.REVOKED,
              ],
            ],
          },
        },
      },
      // 4. 汇总所有收件人的统计结果
      {
        $group: {
          _id: null,
          recipientCount: { $sum: 1 },
          sentCount: { $sum: { $cond: ["$sent", 1, 0] } },
          deliveredCount: { $sum: { $cond: ["$delivered", 1, 0] } },
          readCount: { $sum: { $cond: ["$read", 1, 0] } },
          failedCount: { $sum: { $cond: ["$failed", 1, 0] } },
        },
      },
      {
        $project: {
          _id: 0,
          recipientCount: 1,
          sentCount: 1,
          deliveredCount: 1,
          readCount: 1,
          failedCount: 1,
        },
      },
    ];
    const [result] = await this.DeliveryRecordModel.aggregate(pipeline).exec();
    return (
      result || {
        recipientCount: 0,
        sentCount: 0,
        deliveredCount: 0,
        readCount: 0,
        failedCount: 0,
      }
    );
  }

  /**
   * 接收postmark webhook后更新投递记录状态
   */
  async webhookPostmark(dto: PostmarkWebhookDto) {
    const { MessageID, RecordType, FirstOpen, ReceivedAt } = dto;
    // 不满足条件直接返回
    if (RecordType !== "Open" || FirstOpen === false) {
      return;
    }

    // 根据 MessageID 找到对应记录并更新状态
    const record = await this.DeliveryRecordModel.findOneAndUpdate(
      { providerMsgId: MessageID },
      {
        status: DeliveryRecordStatus.READ,
        readAt: new Date(),
        deliveredAt: dayjs(ReceivedAt).toDate(),
      },
    );

    if (!record) {
      // throw new NotFoundException({
      //   code: errCodes.MESSAGE_NOT_FOUND,
      //   message: `Delivery record with providerMsgId=${MessageID} not found.`,
      // });
      this.logger.error(
        `[delivery record]: Postmark's webhook return wrong MessageID. Delivery record with providerMsgId=${MessageID} not found.`,
      );
    } else {
      await this.messageService.collectMessageStatus(record.message.id);
    }
  }
}
