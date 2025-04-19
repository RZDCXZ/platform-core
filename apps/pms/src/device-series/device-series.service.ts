import { Injectable } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model } from "mongoose";

import { CounterService } from "src/counter";
import { buildMongooseQuery } from "src/lib/mongoose-helper";

import { CreateDeviceSeriesDto } from "./dto/create-device-series.dto";
import { ListDeviceSeriesQuery } from "./dto/list-device-series.dto";
import { UpdateDeviceSeriesDto } from "./dto/update-device-series.dto";
import {
  DeviceSeries,
  DeviceSeriesDocument,
} from "./entities/device-series.entity";

@Injectable()
export class DeviceSeriesService {
  constructor(
    @InjectModel(DeviceSeries.name)
    private readonly deviceSeriesModel: Model<DeviceSeriesDocument>,
    private readonly counterService: CounterService,
  ) {}

  async create(createDto: CreateDeviceSeriesDto) {
    const createdDeviceSeries = new this.deviceSeriesModel({
      ...createDto,
      seriesNo: await this.counterService.incrementCounter({
        name: DeviceSeries.name,
      }),
    });
    return await createdDeviceSeries.save();
  }

  count(query: ListDeviceSeriesQuery): Promise<number> {
    const { filter } = buildMongooseQuery(query);
    return this.deviceSeriesModel.countDocuments(filter).exec();
  }

  list(query: ListDeviceSeriesQuery): Promise<DeviceSeriesDocument[]> {
    const { limit = 10, sort, offset = 0, filter } = buildMongooseQuery(query);
    return this.deviceSeriesModel
      .find(filter)
      .sort(sort)
      .skip(offset)
      .limit(limit)
      .exec();
  }

  get(id: string): Promise<DeviceSeriesDocument> {
    return this.deviceSeriesModel.findById(id).exec();
  }

  update(
    id: string,
    updateDto: UpdateDeviceSeriesDto,
  ): Promise<DeviceSeriesDocument> {
    return this.deviceSeriesModel
      .findByIdAndUpdate(id, updateDto, { new: true })
      .exec();
  }

  delete(id: string) {
    return this.deviceSeriesModel.findByIdAndDelete(id).exec();
  }
}
