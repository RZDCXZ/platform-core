import { Injectable, NotFoundException } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model } from "mongoose";

import { CharacterService } from "src/character";
import { ChatTopicService } from "src/chat-topic";
import { errCodes } from "src/common";
import { buildMongooseQuery } from "src/lib/mongoose-helper";

import { CreateTriggerDto } from "./dto/create-trigger.dto";
import { ListTriggerQuery } from "./dto/list-trigger.dto";
import { UpdateTriggerDto } from "./dto/update-trigger.dto";
import {
  Trigger,
  TriggerDocument,
  TriggerType,
} from "./entities/trigger.entity";

@Injectable()
export class TriggerService {
  constructor(
    @InjectModel(Trigger.name)
    private readonly triggerModel: Model<TriggerDocument>,
    private readonly characterService: CharacterService,
    private readonly chatTopicService: ChatTopicService,
  ) {}

  async checkTarget(type: TriggerType, target: string) {
    if (type === TriggerType.CHARACTER || type === TriggerType.CHARACTER_SKIN) {
      const character = await this.characterService.get(target);
      if (!character)
        throw new NotFoundException({
          code: errCodes.CHARACTER_NOT_FOUND,
          message: `Character ${target} not found.`,
          details: [
            {
              field: "target",
              message: `Character ${target} not found.`,
            },
          ],
        });
    } else if (type === TriggerType.CHAT_TOPIC) {
      const chatTopic = await this.chatTopicService.get(target);
      if (!chatTopic)
        throw new NotFoundException({
          code: errCodes.CHAT_TOPIC_NOT_FOUND,
          message: `ChatTopic ${target} not found.`,
          details: [
            {
              field: "target",
              message: `ChatTopic ${target} not found.`,
            },
          ],
        });
    }
  }

  async create(createDto: CreateTriggerDto) {
    await this.checkTarget(createDto.type, createDto.target);
    const createdTrigger = new this.triggerModel(createDto);
    return await createdTrigger.save();
  }

  count(query: ListTriggerQuery): Promise<number> {
    const { filter } = buildMongooseQuery(query);
    return this.triggerModel.countDocuments(filter).exec();
  }

  list(query: ListTriggerQuery): Promise<TriggerDocument[]> {
    const { limit = 10, sort, offset = 0, filter } = buildMongooseQuery(query);
    return this.triggerModel
      .find(filter)
      .sort(sort)
      .skip(offset)
      .limit(limit)
      .exec();
  }

  get(id: string): Promise<TriggerDocument> {
    return this.triggerModel.findById(id).exec();
  }

  async update(
    id: string,
    updateDto: UpdateTriggerDto,
  ): Promise<TriggerDocument> {
    await this.checkTarget(updateDto.type, updateDto.target);
    return this.triggerModel
      .findByIdAndUpdate(id, updateDto, { new: true })
      .exec();
  }

  delete(id: string) {
    return this.triggerModel.findByIdAndDelete(id).exec();
  }
}
