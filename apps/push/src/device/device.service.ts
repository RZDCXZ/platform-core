import { getUser } from "@haivivi/auth-sdk-ts-fetch";
import {
  BadRequestException,
  HttpStatus,
  Injectable,
  NotFoundException,
  PreconditionFailedException,
} from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model } from "mongoose";

import { errCodes } from "src/common";
import { BaseDeleteDto } from "src/common/base-delete.dto";
import { changeProjectDto } from "src/common/change-project-dto";
import { buildMongooseQuery } from "src/lib/mongoose-helper";
import { ProjectService } from "src/project/project.service";
import { ProviderService } from "src/provider/provider.service";
import { RecipientService } from "src/recipient/recipient.service";

import { CreateDeviceDto } from "./dto/create-device.dto";
import { ListDeviceQuery } from "./dto/list-device.dto";
import { UpdateDeviceDto } from "./dto/update-device.dto";
import { Device, DeviceDocument } from "./entities/device.entity";

@Injectable()
export class DeviceService {
  constructor(
    @InjectModel(Device.name)
    private readonly DeviceModel: Model<DeviceDocument>,
    private readonly projectService: ProjectService,
    private readonly providerService: ProviderService,
    private readonly recipientService: RecipientService,
  ) {}

  async checkParams(dto: CreateDeviceDto | UpdateDeviceDto, id?: string) {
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

      if (project.deleteAt) {
        throw new BadRequestException({
          code: errCodes.PROJECT_DELETED,
          message: `Project ${dto.projectId} is deleted`,
          details: [
            {
              field: "projectId",
              message: `Project ${dto.projectId} is deleted`,
            },
          ],
        });
      }
    }

    /**
     * update接口可能未传projectId，需要根据deviceId来获取projectId
     * 用于判断provider和userId对应的recipient的projectId是否与device的projectId一致
     **/
    let projectId = dto.projectId;
    if (id && !projectId) {
      const device = await this.get(id);
      projectId = device?.project.id;
    }
    if (dto.providerId) {
      const provider = await this.providerService.get(dto.providerId);
      if (!provider) {
        throw new BadRequestException({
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
          message: `Provider(providerId: ${provider.id})'s projectId ${provider.project.id} is not match with device's projectId ${projectId}`,
          details: [
            {
              field: "providerId",
              message: `Provider(providerId: ${provider.id})'s projectId ${provider.project.id} is not match with device's projectId ${projectId}`,
            },
          ],
        });
      }
    }

    if (dto.userId) {
      const user = await getUser({ path: { userId: dto.userId } });
      if (user.response.status !== HttpStatus.OK) {
        throw new BadRequestException({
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
          message: `Recipient(recipientId: ${recipient.id}, userId: ${dto.userId})'s projectId ${recipient.project.id} not match with device's projectId ${projectId}`,
          details: [
            {
              field: "userId",
              message: `Recipient(recipientId: ${recipient.id}, userId: ${dto.userId})'s projectId ${recipient.project.id} not match with device's projectId ${projectId}`,
            },
          ],
        });
      }
    }
  }

  async create(createDto: CreateDeviceDto): Promise<DeviceDocument> {
    await this.checkParams(createDto);
    const created = new this.DeviceModel(changeProjectDto(createDto));
    return created.save();
  }

  count(query: ListDeviceQuery): Promise<number> {
    const { filter } = buildMongooseQuery(changeProjectDto(query));
    return this.DeviceModel.countDocuments(filter).exec();
  }

  list(query: ListDeviceQuery): Promise<DeviceDocument[]> {
    const {
      limit = 10,
      sort,
      offset = 0,
      filter,
    } = buildMongooseQuery(changeProjectDto(query));
    return this.DeviceModel.find(filter)
      .sort(sort)
      .skip(offset)
      .limit(limit)
      .exec();
  }

  get(deviceId: string): Promise<DeviceDocument | null> {
    return this.DeviceModel.findById(deviceId).exec();
  }

  async update(
    id: string,
    updateDto: UpdateDeviceDto,
  ): Promise<DeviceDocument | null> {
    await this.checkParams(updateDto, id);
    return this.DeviceModel.findByIdAndUpdate(id, changeProjectDto(updateDto), {
      new: true,
    }).exec();
  }

  delete(id: string, deleteDto: BaseDeleteDto) {
    return this.DeviceModel.findByIdAndUpdate(id, deleteDto).exec();
  }

  async restore(deviceId: string) {
    const device = await this.DeviceModel.findById(deviceId);
    if (!device) {
      throw new NotFoundException({
        code: errCodes.DEVICE_NOT_FOUND,
        message: `Device ${deviceId} not found.`,
        details: [
          {
            field: "deviceId",
            message: `Device ${deviceId} not found.`,
          },
        ],
      });
    }
    if (!device?.deleteBy || !device?.deleteAt) {
      throw new PreconditionFailedException({
        code: errCodes.DEVICE_CANNOT_RESTORE,
        message: `Device ${deviceId} is not deleted and cannot be restored.`,
        details: [
          {
            field: "deviceId",
            message: `Device ${deviceId} is not in a deleted state.`,
          },
        ],
      });
    }
    return this.DeviceModel.findByIdAndUpdate(
      deviceId,
      {
        $unset: { deleteBy: 1, deleteAt: 1 },
      },
      { new: true },
    ).exec();
  }
}
