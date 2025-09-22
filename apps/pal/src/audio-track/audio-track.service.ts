import { Injectable } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model } from "mongoose";

import { buildMongooseQuery } from "src/lib/mongoose-helper";

import { CreateAudioTrackDto } from "./dto/create-audio-track.dto";
import { ListAudioTrackQuery } from "./dto/list-audio-track.dto";
import { SuggestTagsDto } from "./dto/suggest-tags.dto";
import { UpdateAudioTrackDto } from "./dto/update-audio-track.dto";
import { AudioTrack, AudioTrackDocument } from "./entities/audio-track.entity";

@Injectable()
export class AudioTrackService {
  constructor(
    @InjectModel(AudioTrack.name)
    private audioTrackModel: Model<AudioTrackDocument>,
  ) {}

  async create(createAudioTrackDto: CreateAudioTrackDto): Promise<AudioTrack> {
    const createdAudioTrack = new this.audioTrackModel(createAudioTrackDto);
    return createdAudioTrack.save();
  }

  count(query: ListAudioTrackQuery): Promise<number> {
    const { filter } = buildMongooseQuery(query);
    return this.audioTrackModel.countDocuments(filter).exec();
  }

  list(query: ListAudioTrackQuery): Promise<AudioTrackDocument[]> {
    const { limit, offset, sort, filter } = buildMongooseQuery(query);
    return this.audioTrackModel
      .find(filter)
      .sort(sort)
      .skip(offset)
      .limit(limit)
      .exec();
  }

  get(audioTrackId: string): Promise<AudioTrackDocument | null> {
    return this.audioTrackModel.findById(audioTrackId).exec();
  }

  async update(
    audioTrackId: string,
    updateAudioTrackDto: UpdateAudioTrackDto,
  ): Promise<AudioTrackDocument | null> {
    return this.audioTrackModel
      .findByIdAndUpdate(audioTrackId, updateAudioTrackDto, { new: true })
      .exec();
  }

  async remove(audioTrackId: string): Promise<AudioTrackDocument | null> {
    return this.audioTrackModel.findByIdAndDelete(audioTrackId).exec();
  }

  async countSuggestTags(_queryDto: SuggestTagsDto): Promise<number> {
    const result = await this.audioTrackModel
      .aggregate([
        // 展开 tags 数组
        { $unwind: "$tags" },
        // 按 tag 分组
        { $group: { _id: "$tags" } },
        // 统计总数
        { $count: "total" },
      ])
      .exec();

    return result.length > 0 ? result[0].total : 0;
  }

  async suggestTags(queryDto: SuggestTagsDto): Promise<string[]> {
    const { limit = 10, offset = 0 } = buildMongooseQuery(queryDto);

    const result = await this.audioTrackModel
      .aggregate([
        // 展开 tags 数组
        { $unwind: "$tags" },
        // 按 tag 分组，获取最后使用时间
        {
          $group: {
            _id: "$tags",
            lastUsedAt: { $max: "$createAt" },
          },
        },
        // 按最后使用时间排序
        { $sort: { lastUsedAt: -1 } },
        // 分页
        { $skip: offset },
        { $limit: limit },
        // 只返回标签名
        { $project: { _id: 1 } },
      ])
      .exec();

    return result.map((item) => item._id);
  }
}
