import { Injectable } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model } from "mongoose";

import { buildMongooseQuery } from "src/lib/mongoose-helper";

import { CreateMarkdownContentDto } from "./dto/create-markdown-content.dto";
import { ListMarkdownContentQuery } from "./dto/list-markdown-content.dto";
import { UpdateMarkdownContentDto } from "./dto/update-markdown-content.dto";
import {
  MarkdownContent,
  MarkdownContentDocument,
} from "./entities/markdown-content.entity";

@Injectable()
export class MarkdownContentService {
  constructor(
    @InjectModel(MarkdownContent.name)
    private readonly markdownContentModel: Model<MarkdownContentDocument>,
  ) {}

  async create(createDto: CreateMarkdownContentDto) {
    const createdMarkdownContent = new this.markdownContentModel(createDto);
    return await createdMarkdownContent.save();
  }

  count(query: ListMarkdownContentQuery): Promise<number> {
    const { filter } = buildMongooseQuery(query);
    return this.markdownContentModel.countDocuments(filter).exec();
  }

  list(query: ListMarkdownContentQuery): Promise<MarkdownContentDocument[]> {
    const { limit = 10, sort, offset = 0, filter } = buildMongooseQuery(query);
    return this.markdownContentModel
      .find(filter)
      .sort(sort)
      .skip(offset)
      .limit(limit)
      .exec();
  }

  get(id: string): Promise<MarkdownContentDocument> {
    return this.markdownContentModel.findById(id).exec();
  }

  update(
    id: string,
    updateDto: UpdateMarkdownContentDto,
  ): Promise<MarkdownContentDocument> {
    return this.markdownContentModel
      .findByIdAndUpdate(id, updateDto, { new: true })
      .exec();
  }

  delete(id: string) {
    return this.markdownContentModel.findByIdAndDelete(id).exec();
  }
}
