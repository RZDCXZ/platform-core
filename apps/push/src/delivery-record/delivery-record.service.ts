import { getProjectGear } from "@haivivi/aiot-sdk-ts-fetch";
import { getUser } from "@haivivi/auth-sdk-ts-fetch";
import {
  BadRequestException,
  forwardRef,
  HttpStatus,
  Inject,
  Injectable,
  NotFoundException,
  PreconditionFailedException,
} from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model } from "mongoose";

import { errCodes } from "src/common";
import { BaseDeleteDto } from "src/common/base-delete.dto";
import { changeProjectDto } from "src/common/change-project-dto";
import { settings } from "src/config";
import { buildMongooseQuery } from "src/lib/mongoose-helper";
import { MessageService } from "src/message/message.service";
import { ProjectService } from "src/project/project.service";
import { ProviderService } from "src/provider/provider.service";
import { RecipientService } from "src/recipient/recipient.service";

import {
  BatchUpdateDeliveryRecordDto,
  BatchUpdateDeliveryRecordFilter,
} from "./dto/batch-update-delivery-record.dto";
import { CreateDeliveryRecordDto } from "./dto/create-delivery-record.dto";
import { ListDeliveryRecordQuery } from "./dto/list-delivery-record.dto";
import { UpdateDeliveryRecordDto } from "./dto/update-delivery-record.dto";
import {
  DeliveryRecord,
  DeliveryRecordDocument,
} from "./entities/delivery-record.entity";
import { DeliveryStatus } from "./entities/delivery-record.entity";

const changeDto = (dto: CreateDeliveryRecordDto | UpdateDeliveryRecordDto) => {
  const { contents, ...rest } = dto;
  return {
    ...changeProjectDto(rest),
    ...(contents && {
      contents: Object.keys(contents).reduce((acc, key) => {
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
export class DeliveryRecordService {
  constructor(
    @InjectModel(DeliveryRecord.name)
    private readonly DeliveryRecordModel: Model<DeliveryRecordDocument>,
    private readonly projectService: ProjectService,
    private readonly providerService: ProviderService,
    @Inject(forwardRef(() => MessageService))
    private readonly messageService: MessageService,
    private readonly recipientService: RecipientService,
  ) {}

  async checkParams(
    dto: CreateDeliveryRecordDto | UpdateDeliveryRecordDto,
    id?: string,
  ) {
    if (dto.projectId) {
      const project = await this.projectService.get(dto.projectId);
      if (!project) {
        throw new NotFoundException({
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

      if (message.project.id !== projectId) {
        throw new NotFoundException({
          code: errCodes.PROJECT_NOT_MATCH,
          message: `Message(messageId: ${message.id})'s projectId ${message.project.id} not match with deliveryRecord's projectId ${projectId}.`,
          details: [
            {
              field: "messageId",
              message: `Message(messageId: ${message.id})'s projectId ${message.project.id} not match with deliveryRecord's projectId ${projectId}.`,
            },
          ],
        });
      }
    }

    if (dto.userId) {
      const user = await getUser({ path: { userId: dto.userId } });
      if (user.response.status !== HttpStatus.OK) {
        throw new NotFoundException({
          code: errCodes.USER_NOT_FOUND,
          message: `User ${dto.userId} not found.`,
          details: [
            {
              field: "userId",
              message: `User ${dto.userId} not found.`,
            },
          ],
        });
      }

      const recipient = await this.recipientService.get(`userId:${dto.userId}`);
      if (!recipient) {
        throw new BadRequestException({
          code: errCodes.RECIPIENT_NOT_FOUND,
          message: `Recipient with userId:${dto.userId} not found.`,
          details: [
            {
              field: "userId",
              message: `Recipient with userId:${dto.userId} not found.`,
            },
          ],
        });
      }

      if (recipient.project.id !== projectId) {
        throw new BadRequestException({
          code: errCodes.PROJECT_NOT_MATCH,
          message: `Recipient(recipientId: ${recipient.id}, userId: ${dto.userId})'s projectId ${recipient.project.id} not match with deliveryRecord's projectId ${projectId}`,
          details: [
            {
              field: "userId",
              message: `Recipient(recipientId: ${recipient.id}, userId: ${dto.userId})'s projectId ${recipient.project.id} not match with deliveryRecord's projectId ${projectId}`,
            },
          ],
        });
      }

      if (recipient.id !== dto.recipientId) {
        throw new BadRequestException({
          code: errCodes.RECIPIENT_NOT_MATCH,
          message: `Recipient ${recipient.id} not match with deliveryRecord's recipientId ${dto.recipientId}`,
          details: [
            {
              field: "userId",
              message: `Recipient ${recipient.id} not match with deliveryRecord's recipientId ${dto.recipientId}`,
            },
          ],
        });
      }
    }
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

    if (dto.deviceId) {
      const device = await getProjectGear({
        path: {
          projectKeyOrId: settings.aiot.project.key,
          gearId: dto.deviceId,
        },
      });
      if (device.response.status !== HttpStatus.OK) {
        throw new NotFoundException({
          code: errCodes.DEVICE_NOT_FOUND,
          message: `Device ${dto.deviceId} not found.`,
          details: [
            {
              field: "deviceId",
              message: `Device ${dto.deviceId} not found.`,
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
    const { filter } = buildMongooseQuery(changeProjectDto(query));
    return this.DeliveryRecordModel.countDocuments(filter).exec();
  }

  list(query: ListDeliveryRecordQuery): Promise<DeliveryRecordDocument[]> {
    const {
      limit = 10,
      sort,
      offset = 0,
      filter,
    } = buildMongooseQuery(changeProjectDto(query));
    return this.DeliveryRecordModel.find(filter)
      .sort(sort)
      .skip(offset)
      .limit(limit)
      .exec();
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
        $unset: { deleteBy: 1, deleteAt: 1 },
      },
      { new: true },
    ).exec();
  }

  async recall(deliveryRecordId: string) {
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

    // 更新投递记录状态为已撤回
    return this.DeliveryRecordModel.findByIdAndUpdate(
      deliveryRecordId,
      { status: DeliveryStatus.RECALLED },
      {
        new: true,
      },
    ).exec();
  }

  async recallByMessageId(messageId: string) {
    // 更新此消息的所有投递记录状态为已撤回
    const result = await this.DeliveryRecordModel.updateMany(
      { messageId: messageId },
      { $set: { status: DeliveryStatus.RECALLED } },
    );
    return result;
  }

  async batchCreate(dto: CreateDeliveryRecordDto[]) {
    await this.DeliveryRecordModel.insertMany(dto);
  }

  async batchUpdateDeliveryRecord(
    filter: BatchUpdateDeliveryRecordFilter,
    dto: BatchUpdateDeliveryRecordDto,
  ) {
    await this.DeliveryRecordModel.updateMany(filter, dto);
  }
}
