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
    private readonly recipientService: RecipientService,
  ) {}

  async checkParams(dto: CreateDeviceDto | UpdateDeviceDto, id?: string) {
    /**
     * update接口可能未传projectId，需要根据deviceId来获取projectId
     * 用于判断provider和userId对应的recipient的projectId是否与device的projectId一致
     **/
    let projectId = dto.projectId;
    if (id && !projectId) {
      const device = await this.get(id);
      projectId = device?.project.id;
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
        $unset: {
          deleteBy: 1,
          deleteAt: 1,
        },
      },
      { new: true },
    ).exec();
  }
}
