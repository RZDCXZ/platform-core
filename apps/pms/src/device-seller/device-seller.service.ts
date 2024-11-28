import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';

import { CounterService } from 'src/counter';
import { buildMongooseQuery } from 'src/lib/mongoose-helper';

import { CreateDeviceSellerDto } from './dto/create-device-seller.dto';
import { ListDeviceSellerQuery } from './dto/list-device-seller.dto';
import { UpdateDeviceSellerDto } from './dto/update-device-seller.dto';
import {
  DeviceSeller,
  DeviceSellerDocument,
} from './entities/device-seller.entity';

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

  get(id: string): Promise<DeviceSellerDocument> {
    return this.deviceSellerModel.findById(id).exec();
  }

  update(
    id: string,
    updateDto: UpdateDeviceSellerDto,
  ): Promise<DeviceSellerDocument> {
    return this.deviceSellerModel
      .findByIdAndUpdate(id, updateDto, { new: true })
      .exec();
  }

  delete(id: string) {
    return this.deviceSellerModel.findByIdAndDelete(id).exec();
  }
}
