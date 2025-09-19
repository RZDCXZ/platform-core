import { Injectable } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model } from "mongoose";

import {
  Character,
  CharacterDocument,
} from "src/character/entities/character.entity";
import {
  ChatTopic,
  ChatTopicDocument,
} from "src/chat-topic/entities/chat-topic.entity";
import { buildMongooseQuery } from "src/lib/mongoose-helper";
import { Podcast, PodcastDocument } from "src/podcast/entities/podcast.entity";
import { Voice, VoiceDocument } from "src/voice/entities/voice.entity";

import { CreateLabelDto } from "./dto/create-label.dto";
import { ListLabelQuery } from "./dto/list-label.dto";
import { UpdateLabelDto } from "./dto/update-label.dto";
import { Label, LabelDocument } from "./entities/label.entity";

@Injectable()
export class LabelService {
  constructor(
    @InjectModel(Label.name) private readonly labelModel: Model<LabelDocument>,
    @InjectModel(Character.name)
    private readonly characterModel: Model<CharacterDocument>,
    @InjectModel(ChatTopic.name)
    private readonly chatTopicModel: Model<ChatTopicDocument>,
    @InjectModel(Voice.name)
    private readonly voiceModel: Model<VoiceDocument>,
    @InjectModel(Podcast.name)
    private readonly podcastModel: Model<PodcastDocument>,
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

  async delete(id: string) {
    //删除标签
    const deleted = await this.labelModel.findByIdAndDelete(id).exec();
    if (deleted) {
      //删除角色中的标签
      await this.characterModel.updateMany(
        { labels: id }, // 查询条件
        { $pull: { labels: id } },
      );
      //删除聊天主题中的标签
      await this.chatTopicModel.updateMany(
        { labels: id }, // 查询条件
        { $pull: { labels: id } },
      );
      //删除声音中的标签
      await this.voiceModel.updateMany(
        { labels: id }, // 查询条件
        { $pull: { labels: id } },
      );
      //删除播客中的标签
      await this.podcastModel.updateMany(
        { labels: id }, // 查询条件
        { $pull: { labels: id } },
      );
    }
    return deleted;
  }
}
