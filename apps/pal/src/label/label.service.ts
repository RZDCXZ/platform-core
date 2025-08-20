import { Injectable } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model } from "mongoose";

import { buildMongooseQuery } from "src/lib/mongoose-helper";

import { CreateLabelDto } from "./dto/create-label.dto";
import { ListLabelQuery } from "./dto/list-label.dto";
import { UpdateLabelDto } from "./dto/update-label.dto";
import { Label, LabelDocument } from "./entities/label.entity";

@Injectable()
export class LabelService {
  constructor(
    @InjectModel(Label.name) private readonly labelModel: Model<LabelDocument>,
  ) {}

  async create(createDto: CreateLabelDto) {
    const created = new this.labelModel(createDto);
    return await created.save();
  }

  count(query: ListLabelQuery): Promise<number> {
    const { filter } = buildMongooseQuery(query);
    return this.labelModel.countDocuments(filter).exec();
  }

  list(query: ListLabelQuery): Promise<LabelDocument[]> {
    const { limit = 10, sort, offset = 0, filter } = buildMongooseQuery(query);
    return this.labelModel
      .find(filter)
      .sort(sort)
      .skip(offset)
      .limit(limit)
      .exec();
  }

  get(id: string): Promise<LabelDocument> {
    return this.labelModel.findById(id).exec();
  }

  async update(id: string, updateDto: UpdateLabelDto): Promise<LabelDocument> {
    return await this.labelModel.findByIdAndUpdate(id, updateDto, {
      new: true,
    });
  }

  delete(id: string) {
    return this.labelModel.findByIdAndDelete(id).exec();
  }
}
