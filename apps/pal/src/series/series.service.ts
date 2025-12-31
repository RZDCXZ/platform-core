import { Injectable } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model } from "mongoose";

import { buildMongooseQuery } from "src/lib/mongoose-helper";

import { CreateSeriesDto } from "./dto/create-series.dto";
import { ListSeriesQuery } from "./dto/list-series.dto";
import { UpdateSeriesDto } from "./dto/update-series.dto";
import { Series, SeriesDocument } from "./entities/series.entity";

@Injectable()
export class SeriesService {
  constructor(
    @InjectModel(Series.name)
    private readonly seriesModel: Model<SeriesDocument>,
  ) {}

  async create(createSeriesDto: CreateSeriesDto): Promise<Series> {
    const created = new this.seriesModel(createSeriesDto);
    return created.save();
  }

  async count(query: ListSeriesQuery): Promise<number> {
    const { filter } = buildMongooseQuery(query);
    return this.seriesModel.countDocuments(filter).exec();
  }

  async list(query: ListSeriesQuery): Promise<Series[]> {
    const { limit, offset, sort, filter } = buildMongooseQuery(query);
    return this.seriesModel
      .find(filter)
      .sort(sort)
      .skip(offset)
      .limit(limit)
      .exec();
  }

  async get(id: string): Promise<Series> {
    return this.seriesModel.findById(id).exec();
  }

  async update(id: string, updateDto: UpdateSeriesDto) {
    return this.seriesModel
      .findByIdAndUpdate(id, updateDto, { new: true })
      .exec();
  }

  async delete(id: string): Promise<Series> {
    return this.seriesModel.findByIdAndDelete(id).exec();
  }
}
