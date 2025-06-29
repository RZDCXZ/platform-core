import { Injectable } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import Debug from "debug";
import { Model } from "mongoose";

import {
  Device,
  DeviceDocument,
  DeviceStatus,
} from "src/device/entities/device.entity";
import { buildMongooseQuery } from "src/lib/mongoose-helper";

import { CreateDeviceGenRecordDto } from "./dto/create-device-gen-record.dto";
import { ListDeviceGenRecordQuery } from "./dto/list-device-gen-record.dto";
import { UpdateDeviceGenRecordDto } from "./dto/update-device-gen-record.dto";
import { DeviceProvistionResult } from "./dto/update-device-provision.dto";
import {
  DeviceGenRecord,
  DeviceGenRecordDocument,
} from "./entities/device-gen-record.entity";

const debug = Debug("pms:device-gen-record:service");

const changeDto = (
  dto:
    | CreateDeviceGenRecordDto
    | UpdateDeviceGenRecordDto
    | ListDeviceGenRecordQuery,
) => {
  const { seriesId, sellerId, mfrId, ...rest } = dto;
  return {
    ...rest,
    ...(seriesId && { series: seriesId }),
    ...(sellerId && { seller: sellerId }),
    ...(mfrId && { mfr: mfrId }),
  };
};

@Injectable()
export class DeviceGenRecordService {
  constructor(
    @InjectModel(DeviceGenRecord.name)
    private readonly deviceGenRecordModel: Model<DeviceGenRecordDocument>,
    @InjectModel(Device.name)
    private readonly deviceModel: Model<DeviceDocument>,
  ) {}

  async create(
    createDto: CreateDeviceGenRecordDto,
  ): Promise<DeviceGenRecordDocument> {
    debug("createDto: %O", createDto);

    const createdDeviceGenRecord = new this.deviceGenRecordModel({
      ...changeDto(createDto),
      genAt: new Date(),
    });

    return await createdDeviceGenRecord.save();
  }

  count(query: ListDeviceGenRecordQuery): Promise<number> {
    const { filter } = buildMongooseQuery(changeDto(query));
    return this.deviceGenRecordModel.countDocuments(filter).exec();
  }

  list(query: ListDeviceGenRecordQuery): Promise<DeviceGenRecordDocument[]> {
    const {
      limit = 10,
      sort,
      offset = 0,
      filter,
    } = buildMongooseQuery(changeDto(query));
    return this.deviceGenRecordModel
      .find(filter)
      .sort(sort)
      .skip(offset)
      .limit(limit)
      .exec();
  }

  get(id: string): Promise<DeviceGenRecordDocument> {
    return this.deviceGenRecordModel.findById(id).exec();
  }

  update(
    id: string,
    updateDto: UpdateDeviceGenRecordDto,
  ): Promise<DeviceGenRecordDocument> {
    return this.deviceGenRecordModel
      .findByIdAndUpdate(id, changeDto(updateDto), { new: true })
      .exec();
  }

  delete(id: string) {
    return this.deviceGenRecordModel.findByIdAndDelete(id).exec();
  }

  async updateDeviceProvistion(
    genRecordId: string,
  ): Promise<DeviceProvistionResult> {
    const device = await this.deviceModel
      .findOneAndUpdate(
        {
          genRecordId,
          status: DeviceStatus.UNSPECIFIED,
        },
        {
          status: DeviceStatus.WAITING,
          statusUpdateAt: new Date(),
        },
        { new: true },
      )
      .exec();

    if (!device) {
      return null;
    }

    return {
      sn: device.sn,
      eid: device.eid,
    };
  }
}
