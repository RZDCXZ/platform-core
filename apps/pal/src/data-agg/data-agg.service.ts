import { Injectable } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model } from "mongoose";

import { buildMongooseQuery } from "src/lib/mongoose-helper";

import { CreateHourlyAggregationDto } from "./dto/create-hourly-aggregation.dto";
import { ListHourlyAggregation } from "./dto/list-hourly-aggregation.dto";
import {
  HourlyAggregation,
  HourlyAggregationDocument,
  HourlyAggregationType,
} from "./entities/hourly-aggregation.entity";

@Injectable()
export class DataAggService {
  constructor(
    @InjectModel(HourlyAggregation.name)
    private readonly hourlyAggregationModel: Model<HourlyAggregationDocument>,
  ) {}

  countHourlyAggregation(query: ListHourlyAggregation): Promise<number> {
    const { filter } = buildMongooseQuery(query);
    return this.hourlyAggregationModel.countDocuments(filter).exec();
  }

  // 查询列表
  async listHourlyAggregation(
    query: ListHourlyAggregation,
  ): Promise<HourlyAggregationDocument[]> {
    const { limit = 10, sort, offset = 0, filter } = buildMongooseQuery(query);
    return this.hourlyAggregationModel
      .find(filter)
      .sort(sort)
      .skip(offset)
      .limit(limit)
      .exec();
  }

  // 创建
  async createHourlyAggregation(
    dto: CreateHourlyAggregationDto,
  ): Promise<HourlyAggregationDocument> {
    const hourlyAggregation = new this.hourlyAggregationModel(dto);
    return await hourlyAggregation.save();
  }

  // 清除
  async clearHourlyAggregation(): Promise<void> {
    await this.hourlyAggregationModel.deleteMany({});
  }

  // upsert
  async upsertHourlyAggregation(
    dto: CreateHourlyAggregationDto,
  ): Promise<HourlyAggregationDocument> {
    const filter: any = {
      startTime: dto.startTime,
      type: dto.type,
      userScope: dto.userScope,
      series: dto.series,
    };
    if (dto.type === HourlyAggregationType.HOURLY_EVENT) {
      filter.characterId = dto.characterId;
      filter.chatTopicId = dto.chatTopicId;
    }
    return this.hourlyAggregationModel.findOneAndUpdate(filter, dto, {
      upsert: true,
      new: true,
    });
  }
}
