import { Injectable } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model } from "mongoose";

import { buildMongooseQuery } from "src/lib/mongoose-helper";

import { CreateFirmwareDto } from "./dto/create-firmware.dto";
import { ListFirmwareQuery } from "./dto/list-firmware.dto";
import { UpdateFirmwareDto } from "./dto/update-firmware.dto";
import { Firmware, FirmwareDocument } from "./entities/firmware.entity";

@Injectable()
export class FirmwareService {
  constructor(
    @InjectModel(Firmware.name)
    private readonly firmwareModel: Model<FirmwareDocument>,
  ) {}

  async create(createDto: CreateFirmwareDto): Promise<Firmware> {
    const created = new this.firmwareModel(createDto);
    return created.save();
  }

  async count(query: ListFirmwareQuery): Promise<number> {
    const { filter } = buildMongooseQuery(query);
    return this.firmwareModel.countDocuments(filter).exec();
  }

  async list(query: ListFirmwareQuery): Promise<Firmware[]> {
    const { limit, offset, sort, filter } = buildMongooseQuery(query);
    return this.firmwareModel
      .find(filter)
      .sort(sort)
      .skip(offset)
      .limit(limit)
      .exec();
  }

  async get(id: string): Promise<Firmware> {
    return this.firmwareModel.findById(id).exec();
  }

  async update(id: string, updateDto: UpdateFirmwareDto) {
    return this.firmwareModel
      .findByIdAndUpdate(id, updateDto, { new: true })
      .exec();
  }

  async delete(id: string): Promise<Firmware> {
    return this.firmwareModel.findByIdAndDelete(id).exec();
  }
}
