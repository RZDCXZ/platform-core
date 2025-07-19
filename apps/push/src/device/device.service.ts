import {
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

import { CreateDeviceDto } from "./dto/create-device.dto";
import { ListDeviceQuery } from "./dto/list-device.dto";
import { UpdateDeviceDto } from "./dto/update-device.dto";
import { Device, DeviceDocument } from "./entities/device.entity";
import { Project } from "../project/entities/project.entity";
import { Provider } from "../provider/entities/provider.entity";

@Injectable()
export class DeviceService {
  constructor(
    @InjectModel(Device.name)
    private readonly DeviceModel: Model<DeviceDocument>,
    @InjectModel(Project.name) private readonly projectModel: Model<Project>,
    @InjectModel(Provider.name) private readonly providerModel: Model<Provider>,
  ) {}

  async create(createDto: CreateDeviceDto): Promise<DeviceDocument> {
    const project = await this.projectModel.findOne({
      key: createDto.projectKey,
    });
    if (!project) {
      throw new NotFoundException({
        code: errCodes.PROJECT_NOT_FOUND,
        message: `Project Key ${createDto.projectKey} not found.`,
        details: [
          {
            field: "projectKey",
            message: `Project  Key ${createDto.projectKey} not found.`,
          },
        ],
      });
    }
    const provider = await this.providerModel.findOne({
      key: createDto.providerKey,
    });
    if (!provider) {
      throw new NotFoundException({
        code: errCodes.PROVIDER_NOT_FOUND,
        message: `Provider Key ${createDto.providerKey} not found.`,
        details: [
          {
            field: "providerKey",
            message: `Provider Key ${createDto.providerKey} not found.`,
          },
        ],
      });
    }

    // 验证提供商是否属于指定项目
    if (provider.project.key?.toString() !== project.key?.toString()) {
      throw new PreconditionFailedException({
        code: errCodes.PROJECT_NOT_MATCH,
        message: `Provider ${createDto.projectKey} does not belong to project ${createDto.providerKey}.`,
        details: [
          {
            field: "projectKey",
            message: `Provider ${createDto.projectKey} does not belong to project ${createDto.providerKey}.`,
          },
        ],
      });
    }

    const created = new this.DeviceModel({
      ...createDto,
      project: project._id,
      provider: provider._id,
    });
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
    const updateData: any = { ...updateDto };

    if (updateDto.projectKey) {
      const project = await this.projectModel.findOne({
        key: updateDto.projectKey,
      });
      if (!project) {
        throw new NotFoundException({
          code: errCodes.PROJECT_NOT_FOUND,
          message: `Project Key ${updateDto.projectKey} not found.`,
          details: [
            {
              field: "projectKey",
              message: `Project Key ${updateDto.projectKey} not found.`,
            },
          ],
        });
      }
      updateData.project = project._id;
    }
    if (updateDto.providerKey) {
      const provider = await this.providerModel.findOne({
        key: updateDto.providerKey,
      });
      if (!provider) {
        throw new NotFoundException({
          code: errCodes.PROVIDER_NOT_FOUND,
          message: `Provider ${updateDto.providerKey} not found.`,
          details: [
            {
              field: "providerKey",
              message: `Provider ${updateDto.providerKey} not found.`,
            },
          ],
        });
      }
      updateData.provider = provider._id;
    }

    // 如果同时更新了项目和提供商，验证提供商是否属于指定项目
    if (updateDto.projectKey && updateDto.providerKey) {
      const project = await this.projectModel.findOne({
        key: updateDto.projectKey,
      });
      const provider = await this.providerModel.findOne({
        key: updateDto.providerKey,
      });

      if (
        provider &&
        project &&
        provider.project.key.toString() !== project.key.toString()
      ) {
        throw new PreconditionFailedException({
          code: errCodes.PROJECT_NOT_MATCH,
          message: `Provider ${updateDto.providerKey} does not belong to project ${updateDto.projectKey}.`,
          details: [
            {
              field: "providerKey",
              message: `Provider ${updateDto.providerKey} does not belong to project ${updateDto.projectKey}.`,
            },
          ],
        });
      }
    }

    return this.DeviceModel.findByIdAndUpdate(id, updateData, {
      new: true,
    }).exec();
  }

  delete(id: string, deleteDto: BaseDeleteDto) {
    return this.DeviceModel.findByIdAndUpdate(id, deleteDto).exec();
  }

  async restore(deviceId: string) {
    const device = await this.get(deviceId);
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
        $unset: {
          deleteBy: 1,
          deleteAt: 1,
        },
      },
      { new: true },
    ).exec();
  }

  /**
   * 根据用户ID查询最近活跃的设备
   */
  async getMostActiveDeviceByUserId(
    userId: string,
    projectId?: string,
    providerId?: string,
  ): Promise<DeviceDocument | null> {
    const filter: any = {
      userId,
      deleteAt: { $exists: false }, // 只查询未删除的设备
    };

    if (projectId) {
      filter.project = projectId;
    }

    if (providerId) {
      filter.provider = providerId;
    }

    // 按活跃时间倒序排序，没有活跃时间的放最后，然后取第一个
    return this.DeviceModel.findOne(filter)
      .sort({
        lastActiveTime: -1, // 活跃时间倒序
        _id: -1, // 如果活跃时间相同，按创建时间倒序
      })
      .exec();
  }
}
