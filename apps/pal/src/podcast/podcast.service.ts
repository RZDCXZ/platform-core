import { Injectable } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model } from "mongoose";

import { buildMongooseQuery } from "src/lib/mongoose-helper";

import { CreatePodcastDto } from "./dto/create-podcast.dto";
import { ListPodcastQuery } from "./dto/list-podcast.dto";
import { UpdatePodcastDto } from "./dto/update-podcast.dto";
import { Podcast, PodcastDocument } from "./entities/podcast.entity";

@Injectable()
export class PodcastService {
  constructor(
    @InjectModel(Podcast.name) private readonly PodcastModel: Model<PodcastDocument>,
  ) {}

  async create(createDto: CreatePodcastDto) {
    const createdPodcast = new this.PodcastModel(createDto);
    return await createdPodcast.save();
  }

  count(query: ListPodcastQuery): Promise<number> {
    const { filter } = buildMongooseQuery(query);
    return this.PodcastModel.countDocuments(filter).exec();
  }

  list(query: ListPodcastQuery): Promise<PodcastDocument[]> {
    const {
      limit = 10,
      sort,
      offset = 0,
      filter,
    } = buildMongooseQuery(query);
    return this.PodcastModel.find(filter)
      .sort(sort)
      .skip(offset)
      .limit(limit)
      .exec();
  }

  get(id: string): Promise<PodcastDocument> {
    return this.PodcastModel.findById(id).exec();
  }

  async update(id: string, updateDto: UpdatePodcastDto): Promise<PodcastDocument> {
    return await this.PodcastModel.findByIdAndUpdate(
      id,
      updateDto,
      {
        new: true,
      },
    ).exec();
  }

  async delete(id: string) {
    return await this.PodcastModel.findByIdAndDelete(id).exec();
  }
}
