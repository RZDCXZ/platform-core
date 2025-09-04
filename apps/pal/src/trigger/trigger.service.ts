import { Injectable, NotFoundException } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { isValidObjectId, Model } from "mongoose";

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
    if (
      type === TriggerType.CHARACTER ||
      type === TriggerType.CHARACTER_SKIN ||
      type === TriggerType.CHARACTER_AD
    ) {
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
    const trigger = await createdTrigger.save();
    if (
      createDto.type === TriggerType.CHARACTER ||
      createDto.type === TriggerType.CHARACTER_AD ||
      createDto.type === TriggerType.CHARACTER_SKIN
    ) {
      await this.characterService.updateTriggerCount(createDto.target);
    } else if (createDto.type === TriggerType.CHAT_TOPIC) {
      await this.chatTopicService.updateTriggerCount(createDto.target);
    }
    return trigger;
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

  get(searchCriteria: string): Promise<TriggerDocument> {
    // 检查是否是有效的 MongoDB ObjectId
    if (isValidObjectId(searchCriteria)) {
      return this.triggerModel.findById(searchCriteria).exec();
    } else {
      // 检查是否符合 prop:value 格式
      const parts = searchCriteria.split(":");
      if (parts.length === 2) {
        const [prop, value] = parts;
        const query = { [prop as string]: value }; // 构造查询条件
        return this.triggerModel.findOne(query).exec();
      }
    }
    // 如果既不是有效的 ObjectId 也不是 prop:value 格式，返回 null
    return Promise.resolve(null);
  }

  async update(
    searchCriteria: string,
    updateDto: UpdateTriggerDto,
  ): Promise<TriggerDocument> {
    await this.checkTarget(updateDto.type, updateDto.target);

    // 先获取原始触发器数据
    const originalTrigger = await this.get(searchCriteria);
    if (!originalTrigger) {
      return null;
    }

    let updatedTrigger: TriggerDocument;
    // 检查是否是有效的 MongoDB ObjectId
    if (isValidObjectId(searchCriteria)) {
      updatedTrigger = await this.triggerModel
        .findByIdAndUpdate(searchCriteria, updateDto, {
          new: true,
        })
        .exec();
    } else {
      // 检查是否符合 prop:value 格式
      const parts = searchCriteria.split(":");
      if (parts.length === 2) {
        const [prop, value] = parts;
        const query = { [prop as string]: value }; // 构造查询条件
        updatedTrigger = await this.triggerModel
          .findOneAndUpdate(query, updateDto, {
            new: true,
          })
          .exec();
      }
    }

    if (!updatedTrigger) {
      return null;
    }

    // 检查 target 或 type 是否发生了变化
    const targetChanged = originalTrigger.target !== updatedTrigger.target;
    const typeChanged = originalTrigger.type !== updatedTrigger.type;

    if (targetChanged || typeChanged) {
      // 更新原始 target 的计数
      if (
        originalTrigger.type === TriggerType.CHARACTER ||
        originalTrigger.type === TriggerType.CHARACTER_AD ||
        originalTrigger.type === TriggerType.CHARACTER_SKIN
      ) {
        await this.characterService.updateTriggerCount(originalTrigger.target);
      } else if (originalTrigger.type === TriggerType.CHAT_TOPIC) {
        await this.chatTopicService.updateTriggerCount(originalTrigger.target);
      }

      // 更新新的 target 的计数
      if (
        updatedTrigger.type === TriggerType.CHARACTER ||
        updatedTrigger.type === TriggerType.CHARACTER_AD ||
        updatedTrigger.type === TriggerType.CHARACTER_SKIN
      ) {
        await this.characterService.updateTriggerCount(updatedTrigger.target);
      } else if (updatedTrigger.type === TriggerType.CHAT_TOPIC) {
        await this.chatTopicService.updateTriggerCount(updatedTrigger.target);
      }
    }

    return updatedTrigger;
  }

  async delete(searchCriteria: string) {
    let trigger: TriggerDocument | null = null;
    // 检查是否是有效的 MongoDB ObjectId
    if (isValidObjectId(searchCriteria)) {
      trigger = await this.triggerModel
        .findByIdAndDelete(searchCriteria, { new: true })
        .exec();
    } else {
      // 检查是否符合 prop:value 格式
      const parts = searchCriteria.split(":");
      if (parts.length === 2) {
        const [prop, value] = parts;
        const query = { [prop as string]: value }; // 构造查询条件
        trigger = await this.triggerModel
          .findOneAndDelete(query, { new: true })
          .exec();
      }
    }
    if (!trigger) {
      return;
    }

    if (
      trigger.type === TriggerType.CHARACTER ||
      trigger.type === TriggerType.CHARACTER_AD ||
      trigger.type === TriggerType.CHARACTER_SKIN
    ) {
      await this.characterService.updateTriggerCount(trigger.target);
    } else if (trigger.type === TriggerType.CHAT_TOPIC) {
      await this.chatTopicService.updateTriggerCount(trigger.target);
    }
    return trigger;
  }
}
