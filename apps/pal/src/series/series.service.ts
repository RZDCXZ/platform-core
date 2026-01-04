import { Injectable } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { isMongoId } from "class-validator";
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

  async getIdOrCode(searchCriteria: string): Promise<Series> {
    if (isMongoId(searchCriteria)) {
      return this.seriesModel.findById(searchCriteria).exec();
    } else {
      const parts = searchCriteria.split(":");
      if (parts.length === 2) {
        const [prop, value] = parts;

        const query =
          prop === "seriesCode"
            ? { seriesCode: Number(value) }
            : { [prop as string]: value }; // 构造查询条件
        return this.seriesModel.findOne(query).exec();
      }
    }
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
