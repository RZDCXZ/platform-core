import { Injectable } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { isValidObjectId, Model } from "mongoose";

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

  get(searchCriteria: string): Promise<DeviceSeriesDocument | null> {
    // Check if it's a valid MongoDB ObjectId
    if (isValidObjectId(searchCriteria)) {
      return this.deviceSeriesModel.findById(searchCriteria).exec();
    } else {
      // Check if it matches prop:value format
      const parts = searchCriteria.split(":");
      if (parts.length === 2) {
        const [prop, value] = parts;
        const query = { [prop as string]: value };
        return this.deviceSeriesModel.findOne(query).exec();
      }
    }
    // Return null if neither a valid ObjectId nor prop:value format
    return Promise.resolve(null);
  }

  update(
    searchCriteria: string,
    updateDto: UpdateDeviceSeriesDto,
  ): Promise<DeviceSeriesDocument | null> {
    // 检查是否是有效的 MongoDB ObjectId
    if (isValidObjectId(searchCriteria)) {
      return this.deviceSeriesModel
        .findByIdAndUpdate(searchCriteria, updateDto, { new: true })
        .exec();
    } else {
      // 检查是否符合 prop:value 格式
      const parts = searchCriteria.split(":");
      if (parts.length === 2) {
        const [prop, value] = parts;
        const query = { [prop as string]: value }; // 构造查询条件
        return this.deviceSeriesModel
          .findOneAndUpdate(query, updateDto, { new: true })
          .exec();
      }
    }
    // 如果既不是有效的 ObjectId 也不是 prop:value 格式，返回 null
    return Promise.resolve(null);
  }

  delete(searchCriteria: string): Promise<DeviceSeriesDocument | null> {
    // 检查是否是有效的 MongoDB ObjectId
    if (isValidObjectId(searchCriteria)) {
      return this.deviceSeriesModel.findByIdAndDelete(searchCriteria).exec();
    } else {
      // 检查是否符合 prop:value 格式
      const parts = searchCriteria.split(":");
      if (parts.length === 2) {
        const [prop, value] = parts;
        const query = { [prop as string]: value }; // 构造查询条件
        return this.deviceSeriesModel.findOneAndDelete(query).exec();
      }
    }
    // 如果既不是有效的 ObjectId 也不是 prop:value 格式，返回 null
    return Promise.resolve(null);
  }
}
