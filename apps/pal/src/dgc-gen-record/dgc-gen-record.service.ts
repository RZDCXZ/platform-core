import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';

import { buildMongooseQuery } from 'src/lib/mongoose-helper';

import { CreateDgcGenRecordDto } from './dto/create-dgc-gen-record.dto';
import { ListDgcGenRecordQuery } from './dto/list-dgc-gen-record.dto';
import { UpdateDgcGenRecordDto } from './dto/update-dgc-gen-record.dto';
import {
  DgcGenRecord,
  DgcGenRecordDocument,
} from './entities/dgc-gen-record.entity';

const changeDto = (
  dto: CreateDgcGenRecordDto | UpdateDgcGenRecordDto | ListDgcGenRecordQuery,
) => {
  const { campaignId, ...rest } = dto;
  return {
    ...rest,
    ...(campaignId && { campaign: campaignId }),
  };
};

@Injectable()
export class DgcGenRecordService {
  constructor(
    @InjectModel(DgcGenRecord.name)
    private readonly DgcGenRecordModel: Model<DgcGenRecordDocument>,
  ) {}

  async create(
    createDto: CreateDgcGenRecordDto,
  ): Promise<DgcGenRecordDocument> {
    const createdDgcGenRecord = new this.DgcGenRecordModel({
      ...changeDto(createDto),
      genAt: new Date(),
    });

    return await createdDgcGenRecord.save();
  }

  count(query: ListDgcGenRecordQuery): Promise<number> {
    const { filter } = buildMongooseQuery(changeDto(query));
    return this.DgcGenRecordModel.countDocuments(filter).exec();
  }

  list(query: ListDgcGenRecordQuery): Promise<DgcGenRecordDocument[]> {
    const {
      limit = 10,
      sort,
      offset = 0,
      filter,
    } = buildMongooseQuery(changeDto(query));
    return this.DgcGenRecordModel.find(filter)
      .sort(sort)
      .skip(offset)
      .limit(limit)
      .exec();
  }

  get(id: string): Promise<DgcGenRecordDocument> {
    return this.DgcGenRecordModel.findById(id).exec();
  }

  update(
    id: string,
    updateDto: UpdateDgcGenRecordDto,
  ): Promise<DgcGenRecordDocument> {
    return this.DgcGenRecordModel.findByIdAndUpdate(id, changeDto(updateDto), {
      new: true,
    }).exec();
  }

  delete(id: string) {
    return this.DgcGenRecordModel.findByIdAndDelete(id).exec();
  }
}
