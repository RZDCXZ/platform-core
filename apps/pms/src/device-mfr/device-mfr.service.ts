import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';

import { CounterService } from 'src/counter';
import { buildMongooseQuery } from 'src/lib/mongoose-helper';

import { CreateDeviceMfrDto } from './dto/create-device-mfr.dto';
import { ListDeviceMfrQuery } from './dto/list-device-mfr.dto';
import { UpdateDeviceMfrDto } from './dto/update-device-mfr.dto';
import { DeviceMfr, DeviceMfrDocument } from './entities/device-mfr.entity';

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

  get(id: string): Promise<DeviceMfrDocument> {
    return this.deviceMfrModel.findById(id).exec();
  }

  update(
    id: string,
    updateDto: UpdateDeviceMfrDto,
  ): Promise<DeviceMfrDocument> {
    return this.deviceMfrModel
      .findByIdAndUpdate(id, updateDto, { new: true })
      .exec();
  }

  delete(id: string) {
    return this.deviceMfrModel.findByIdAndDelete(id).exec();
  }
}
