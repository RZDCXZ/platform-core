import { Injectable } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model } from "mongoose";

import { buildMongooseQuery } from "src/lib/mongoose-helper";

import { CreateTagDto } from "./dto/create-tag.dto";
import { ListTagQuery } from "./dto/list-tag.dto";
import { UpdateTagDto } from "./dto/update-tag.dto";
import { Tag, TagDocument } from "./entities/tag.entity";

@Injectable()
export class TagService {
  constructor(
    @InjectModel(Tag.name) private readonly tagModel: Model<TagDocument>,
  ) {}

  async create(createDto: CreateTagDto) {
    const createdTag = new this.tagModel(createDto);
    return await createdTag.save();
  }

  count(query: ListTagQuery): Promise<number> {
    const { filter } = buildMongooseQuery(query);
    return this.tagModel.countDocuments(filter).exec();
  }

  list(query: ListTagQuery): Promise<TagDocument[]> {
    const { limit = 10, sort, offset = 0, filter } = buildMongooseQuery(query);
    return this.tagModel
      .find(filter)
      .sort(sort)
      .skip(offset)
      .limit(limit)
      .exec();
  }

  get(id: string): Promise<TagDocument> {
    return this.tagModel.findById(id).exec();
  }

  update(id: string, updateDto: UpdateTagDto): Promise<TagDocument> {
    return this.tagModel.findByIdAndUpdate(id, updateDto, { new: true }).exec();
  }

  upsert(tag: CreateTagDto) {
    return this.tagModel
      .findOneAndUpdate({ name: tag.name }, tag, {
        upsert: true,
        new: true,
      })
      .exec();
  }

  delete(id: string) {
    return this.tagModel.findByIdAndDelete(id).exec();
  }
}
