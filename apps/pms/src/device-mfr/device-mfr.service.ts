import { Injectable } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { isValidObjectId, Model } from "mongoose";

import { CounterService } from "src/counter";
import { buildMongooseQuery } from "src/lib/mongoose-helper";

import { CreateDeviceMfrDto } from "./dto/create-device-mfr.dto";
import { ListDeviceMfrQuery } from "./dto/list-device-mfr.dto";
import { UpdateDeviceMfrDto } from "./dto/update-device-mfr.dto";
import { DeviceMfr, DeviceMfrDocument } from "./entities/device-mfr.entity";

@Injectable()
export class DeviceMfrService {
  constructor(
    @InjectModel(DeviceMfr.name)
    private readonly deviceMfrModel: Model<DeviceMfrDocument>,
    private readonly counterService: CounterService,
  ) {}

  async create(createDto: CreateDeviceMfrDto) {
    const createdDeviceMfr = new this.deviceMfrModel({
      ...createDto,
      mfrNo: await this.counterService.incrementCounter({
        name: DeviceMfr.name,
      }),
    });
    return await createdDeviceMfr.save();
  }

  count(query: ListDeviceMfrQuery): Promise<number> {
    const { filter } = buildMongooseQuery(query);
    return this.deviceMfrModel.countDocuments(filter).exec();
  }

  list(query: ListDeviceMfrQuery): Promise<DeviceMfrDocument[]> {
    const { limit = 10, sort, offset = 0, filter } = buildMongooseQuery(query);
    return this.deviceMfrModel
      .find(filter)
      .sort(sort)
      .skip(offset)
      .limit(limit)
      .exec();
  }

  get(searchCriteria: string): Promise<DeviceMfrDocument | null> {
    // Check if it's a valid MongoDB ObjectId
    if (isValidObjectId(searchCriteria)) {
      return this.deviceMfrModel.findById(searchCriteria).exec();
    } else {
      // Check if it matches prop:value format
      const parts = searchCriteria.split(":");
      if (parts.length === 2) {
        const [prop, value] = parts;
        const query = { [prop as string]: value };
        return this.deviceMfrModel.findOne(query).exec();
      }
    }
    // Return null if neither a valid ObjectId nor prop:value format
    return Promise.resolve(null);
  }

  update(
    searchCriteria: string,
    updateDto: UpdateDeviceMfrDto,
  ): Promise<DeviceMfrDocument | null> {
    // 检查是否是有效的 MongoDB ObjectId
    if (isValidObjectId(searchCriteria)) {
      return this.deviceMfrModel
        .findByIdAndUpdate(searchCriteria, updateDto, { new: true })
        .exec();
    } else {
      // 检查是否符合 prop:value 格式
      const parts = searchCriteria.split(":");
      if (parts.length === 2) {
        const [prop, value] = parts;
        const query = { [prop as string]: value }; // 构造查询条件
        return this.deviceMfrModel
          .findOneAndUpdate(query, updateDto, { new: true })
          .exec();
      }
    }
    // 如果既不是有效的 ObjectId 也不是 prop:value 格式，返回 null
    return Promise.resolve(null);
  }

  delete(searchCriteria: string): Promise<DeviceMfrDocument | null> {
    // 检查是否是有效的 MongoDB ObjectId
    if (isValidObjectId(searchCriteria)) {
      return this.deviceMfrModel.findByIdAndDelete(searchCriteria).exec();
    } else {
      // 检查是否符合 prop:value 格式
      const parts = searchCriteria.split(":");
      if (parts.length === 2) {
        const [prop, value] = parts;
        const query = { [prop as string]: value }; // 构造查询条件
        return this.deviceMfrModel.findOneAndDelete(query).exec();
      }
    }
    // 如果既不是有效的 ObjectId 也不是 prop:value 格式，返回 null
    return Promise.resolve(null);
  }
}
