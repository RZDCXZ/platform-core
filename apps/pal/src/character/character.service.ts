import { Injectable } from "@nestjs/common";
import { EventEmitter2 } from "@nestjs/event-emitter";
import { InjectModel } from "@nestjs/mongoose";
import { Model } from "mongoose";

import {
  EVENT_CHARACTER_CREATED,
  EVENT_CHARACTER_DELETED,
  EVENT_CHARACTER_UPDATED,
} from "src/config/constants";
import { buildMongooseQuery } from "src/lib/mongoose-helper";

import {
  CharacterCreatedEvent,
  CharacterDeletedEvent,
  CharacterUpdatedEvent,
} from "./character.events";
import { CreateCharacterDto } from "./dto/create-character.dto";
import { ListCharacterQuery } from "./dto/list-character.dto";
import { UpdateCharacterDto } from "./dto/update-character.dto";
import { Character, CharacterDocument } from "./entities/character.entity";

const changeDto = (
  obj: CreateCharacterDto | UpdateCharacterDto | ListCharacterQuery,
) => {
  const { tunedLLMId, voiceId, tagIds, labelIds, ...rest } = obj;
  return {
    ...rest,
    ...(tunedLLMId && { tunedLLM: tunedLLMId }),
    ...(voiceId && { voice: voiceId }),
    ...(tagIds && { tags: tagIds }),
    ...(labelIds && { labels: labelIds }),
  };
};

const changeQueryDto = (obj: ListCharacterQuery) => {
  const { tagIds_nin, tunedLLMId_ne, voiceIdId_ne, ...rest } = obj;
  return {
    ...changeDto(rest),
    ...(tagIds_nin && { tags_nin: tagIds_nin }),
    ...(tunedLLMId_ne && { tunedLLM_ne: tunedLLMId_ne }),
    ...(voiceIdId_ne && { voice_ne: voiceIdId_ne }),
  };
};

@Injectable()
export class CharacterService {
  constructor(
    private readonly eventEmitter: EventEmitter2,
    @InjectModel(Character.name)
    private readonly characterModel: Model<CharacterDocument>,
  ) {}

  async create(createDto: CreateCharacterDto) {
    const createdCharacter = new this.characterModel(changeDto(createDto));
    await createdCharacter.save();

    this.eventEmitter.emit(
      EVENT_CHARACTER_CREATED,
      new CharacterCreatedEvent(createdCharacter),
    );

    return createdCharacter;
  }

  count(query: ListCharacterQuery): Promise<number> {
    const { filter } = buildMongooseQuery(changeQueryDto(query));
    return this.characterModel.countDocuments(filter).exec();
  }

  list(query: ListCharacterQuery): Promise<CharacterDocument[]> {
    const {
      limit = 10,
      sort,
      offset = 0,
      filter,
    } = buildMongooseQuery(changeQueryDto(query));

    return this.characterModel
      .find(filter)
      .sort(sort)
      .skip(offset)
      .limit(limit)
      .exec();
  }

  get(id: string): Promise<CharacterDocument> {
    return this.characterModel.findById(id).exec();
  }

  async update(
    id: string,
    updateDto: UpdateCharacterDto,
  ): Promise<CharacterDocument> {
    const updatedCharacter = await this.characterModel
      .findByIdAndUpdate(id, changeDto(updateDto), { new: true })
      .exec();

    this.eventEmitter.emit(
      EVENT_CHARACTER_UPDATED,
      new CharacterUpdatedEvent(updatedCharacter),
    );

    return updatedCharacter;
  }

  async delete(id: string) {
    const result = await this.characterModel.findByIdAndDelete(id).exec();

    this.eventEmitter.emit(
      EVENT_CHARACTER_DELETED,
      new CharacterDeletedEvent(id),
    );

    return result;
  }

  /**
   *  更新设备数量
   * @param id
   * @param count
   * @returns
   */
  updateDeviceNum(id: string, count: number) {
    return this.characterModel
      .findByIdAndUpdate(id, { $inc: { deviceNum: count } }, { new: true })
      .exec();
  }

  /**
   * 更新触发器数量
   * @param id
   * @param count
   * @returns
   */
  updateTriggerCount(id: string, count: number) {
    return this.characterModel
      .findByIdAndUpdate(id, { $inc: { triggerCount: count } }, { new: true })
      .exec();
  }

  /**
   * 更新小塑像数量
   * @param id
   * @param count
   * @returns
   */
  updateFigurineCount(id: string, count: number) {
    return this.characterModel
      .findByIdAndUpdate(id, { $inc: { figurineCount: count } }, { new: true })
      .exec();
  }
}
