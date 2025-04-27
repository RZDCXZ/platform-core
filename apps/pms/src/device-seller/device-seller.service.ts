import { Injectable } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { isValidObjectId, Model } from "mongoose";

import { CounterService } from "src/counter";
import { buildMongooseQuery } from "src/lib/mongoose-helper";

import { CreateDeviceSellerDto } from "./dto/create-device-seller.dto";
import { ListDeviceSellerQuery } from "./dto/list-device-seller.dto";
import { UpdateDeviceSellerDto } from "./dto/update-device-seller.dto";
import {
  DeviceSeller,
  DeviceSellerDocument,
} from "./entities/device-seller.entity";

@Injectable()
export class DeviceSellerService {
  constructor(
    @InjectModel(DeviceSeller.name)
    private readonly deviceSellerModel: Model<DeviceSellerDocument>,
    private readonly counterService: CounterService,
  ) {}

  async create(createDto: CreateDeviceSellerDto) {
    const createdDeviceSeller = new this.deviceSellerModel({
      ...createDto,
      sellerNo: await this.counterService.incrementCounter({
        name: DeviceSeller.name,
      }),
    });
    return await createdDeviceSeller.save();
  }

  count(query: ListDeviceSellerQuery): Promise<number> {
    const { filter } = buildMongooseQuery(query);
    return this.deviceSellerModel.countDocuments(filter).exec();
  }

  list(query: ListDeviceSellerQuery): Promise<DeviceSellerDocument[]> {
    const { limit = 10, sort, offset = 0, filter } = buildMongooseQuery(query);
    return this.deviceSellerModel
      .find(filter)
      .sort(sort)
      .skip(offset)
      .limit(limit)
      .exec();
  }

  get(searchCriteria: string): Promise<DeviceSellerDocument | null> {
    // Check if it's a valid MongoDB ObjectId
    if (isValidObjectId(searchCriteria)) {
      return this.deviceSellerModel.findById(searchCriteria).exec();
    } else {
      // Check if it matches prop:value format
      const parts = searchCriteria.split(":");
      if (parts.length === 2) {
        const [prop, value] = parts;
        const query = { [prop as string]: value };
        return this.deviceSellerModel.findOne(query).exec();
      }
    }
    // Return null if neither a valid ObjectId nor prop:value format
    return Promise.resolve(null);
  }

  update(
    searchCriteria: string,
    updateDto: UpdateDeviceSellerDto,
  ): Promise<DeviceSellerDocument | null> {
    // 检查是否是有效的 MongoDB ObjectId
    if (isValidObjectId(searchCriteria)) {
      return this.deviceSellerModel
        .findByIdAndUpdate(searchCriteria, updateDto, { new: true })
        .exec();
    } else {
      // 检查是否符合 prop:value 格式
      const parts = searchCriteria.split(":");
      if (parts.length === 2) {
        const [prop, value] = parts;
        const query = { [prop as string]: value }; // 构造查询条件
        return this.deviceSellerModel
          .findOneAndUpdate(query, updateDto, { new: true })
          .exec();
      }
    }
    // 如果既不是有效的 ObjectId 也不是 prop:value 格式，返回 null
    return Promise.resolve(null);
  }

  delete(searchCriteria: string): Promise<DeviceSellerDocument | null> {
    // 检查是否是有效的 MongoDB ObjectId
    if (isValidObjectId(searchCriteria)) {
      return this.deviceSellerModel.findByIdAndDelete(searchCriteria).exec();
    } else {
      // 检查是否符合 prop:value 格式
      const parts = searchCriteria.split(":");
      if (parts.length === 2) {
        const [prop, value] = parts;
        const query = { [prop as string]: value }; // 构造查询条件
        return this.deviceSellerModel.findOneAndDelete(query).exec();
      }
    }
    // 如果既不是有效的 ObjectId 也不是 prop:value 格式，返回 null
    return Promise.resolve(null);
  }
}
