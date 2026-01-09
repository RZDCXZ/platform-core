import { ConflictException, Injectable } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { isObjectIdOrHexString, Model } from "mongoose";

import {
  Character,
  CharacterDocument,
} from "src/character/entities/character.entity";
import {
  ChatTopic,
  ChatTopicDocument,
} from "src/chat-topic/entities/chat-topic.entity";
import { errCodes } from "src/common";
import { buildMongooseQuery } from "src/lib/mongoose-helper";

import { CreateTunedLLMDto } from "./dto/create-tuned-llm.dto";
import { ListTunedLLMQuery } from "./dto/list-tuned-llm.dto";
import { UpdateTunedLLMDto } from "./dto/update-tuned-llm.dto";
import { TunedLLM, TunedLLMDocument } from "./entities/tuned-llm.entity";

@Injectable()
export class TunedLLMService {
  constructor(
    @InjectModel(TunedLLM.name)
    private readonly tunedLLMModel: Model<TunedLLMDocument>,
    @InjectModel(Character.name)
    private readonly characterModel: Model<CharacterDocument>,
    @InjectModel(ChatTopic.name)
    private readonly chatTopicModel: Model<ChatTopicDocument>,
  ) {}

  create(createDto: CreateTunedLLMDto) {
    const createdTunedLLM = new this.tunedLLMModel(createDto);
    return createdTunedLLM.save();
  }

  count(query: ListTunedLLMQuery): Promise<number> {
    const { filter } = buildMongooseQuery(query);
    return this.tunedLLMModel.countDocuments(filter).exec();
  }

  list(query: ListTunedLLMQuery): Promise<TunedLLMDocument[]> {
    const { limit = 10, sort, offset = 0, filter } = buildMongooseQuery(query);
    return this.tunedLLMModel
      .find(filter)
      .sort(sort)
      .skip(offset)
      .limit(limit)
      .exec();
  }

  get(id: string): Promise<TunedLLMDocument> {
    return this.tunedLLMModel.findById(id).exec();
  }

  getByKeyOrId(keyOrId: string): Promise<TunedLLMDocument> {
    if (isObjectIdOrHexString(keyOrId)) {
      return this.tunedLLMModel.findById(keyOrId).exec();
    }
    return this.tunedLLMModel.findOne({ key: keyOrId }).exec();
  }

  getWithSecrets(id: string): Promise<TunedLLMDocument> {
    return this.tunedLLMModel.findById(id).select("+secrets").exec();
  }

  update(id: string, updateDto: UpdateTunedLLMDto): Promise<TunedLLMDocument> {
    return this.tunedLLMModel
      .findByIdAndUpdate(id, updateDto, { new: true })
      .exec();
  }

  upsert(tunedLLM: CreateTunedLLMDto) {
    return this.tunedLLMModel
      .findOneAndUpdate({ name: tunedLLM.name }, tunedLLM, { upsert: true })
      .exec();
  }

  delete(id: string) {
    return this.tunedLLMModel.findByIdAndDelete(id).exec();
  }

  async safeDelete(id: string) {
    const [character, chatTopic] = await Promise.all([
      this.characterModel
        .findOne({
          $or: [{ tunedLLM: id }, { tunedLLMBackup: id }],
        })
        .exec(),
      this.chatTopicModel
        .findOne({
          $or: [{ tunedLLM: id }, { tunedLLMBackup: id }],
        })
        .exec(),
    ]);

    if (character || chatTopic) {
      throw new ConflictException({
        code: errCodes.TUNED_LLM_IN_USE,
        message:
          "Cannot delete: TunedLLM is in use by characters or chat topics.",
      });
    }

    return this.delete(id);
  }
}
