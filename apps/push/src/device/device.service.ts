import { Injectable, PreconditionFailedException } from "@nestjs/common";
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

@Injectable()
export class DeviceService {
  constructor(
    @InjectModel(Device.name)
    private readonly DeviceModel: Model<DeviceDocument>,
  ) {}

  async create(createDto: CreateDeviceDto): Promise<DeviceDocument> {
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
    return this.DeviceModel.findByIdAndUpdate(id, changeProjectDto(updateDto), {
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
}
