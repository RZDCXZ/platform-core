import { Injectable, NotFoundException } from "@nestjs/common";
import { EventEmitter2 } from "@nestjs/event-emitter";
import { InjectModel } from "@nestjs/mongoose";
import { Model } from "mongoose";

import { errCodes } from "src/common";
import {
  EVENT_CHARACTER_CREATED,
  EVENT_CHARACTER_DELETED,
  EVENT_CHARACTER_UPDATED,
} from "src/config/constants";
import {
  Figurine,
  FigurineDocument,
} from "src/figurine/entities/figurine.entity";
import { buildMongooseQuery } from "src/lib/mongoose-helper";
import {
  Trigger,
  TriggerDocument,
  TriggerType,
} from "src/trigger/entities/trigger.entity";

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
  const { tunedLLMId, tunedLLMBackupId, voiceId, tagIds, labelIds, ...rest } =
    obj;
  return {
    ...rest,
    ...(tunedLLMId && { tunedLLM: tunedLLMId }),
    ...(tunedLLMBackupId && { tunedLLMBackup: tunedLLMBackupId }),
    ...(voiceId && { voice: voiceId }),
    ...(tagIds && { tags: tagIds }),
    ...(labelIds && { labels: labelIds }),
  };
};

const buildSortStage = (sort?: string): Record<string, 1 | -1> => {
  if (!sort) {
    return { createAt: -1, updateAt: -1 };
  }
  const stage: Record<string, 1 | -1> = {};
  const sortParams = sort.split(" ");
  for (const param of sortParams) {
    const key = param.startsWith("-") ? param.slice(1) : param;
    const num = param.startsWith("-") ? -1 : 1;
    stage[key] = num;
  }
  return stage;
};

const changeQueryDto = (obj: ListCharacterQuery) => {
  const {
    tagIds_nin,
    tunedLLMId_ne,
    voiceIdId_ne,
    search: _search,
    ...rest
  } = obj;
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
    @InjectModel(Trigger.name)
    private readonly triggerModel: Model<TriggerDocument>,
    @InjectModel(Figurine.name)
    private readonly figurineModel: Model<FigurineDocument>,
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
    if (query.search) {
      return this.aggregateCount(query);
    }
    const { filter } = buildMongooseQuery(changeQueryDto(query));
    return this.characterModel.countDocuments(filter).exec();
  }

  /**
   * 构建角色聚合管道的公共部分
   */
  private buildCharacterPipeline(query: ListCharacterQuery) {
    const { filter } = buildMongooseQuery(query);
    const { search, ...rest } = filter;

    return [
      {
        $lookup: {
          from: "tunedllms",
          let: { tunedLLMId: { $toObjectId: "$tunedLLM" } },
          pipeline: [
            { $match: { $expr: { $eq: ["$_id", "$$tunedLLMId"] } } },
          ],
          as: "tune",
        },
      },
      {
        $unwind: {
          path: "$tune",
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $set: { tunedLLM: "$tune" },
      },
      {
        $unset: "tune",
      },
      {
        $lookup: {
          from: "tunedllms",
          let: { tunedLLMBackupId: { $toObjectId: "$tunedLLMBackup" } },
          pipeline: [
            { $match: { $expr: { $eq: ["$_id", "$$tunedLLMBackupId"] } } },
          ],
          as: "tuneBackup",
        },
      },
      {
        $unwind: {
          path: "$tuneBackup",
          preserveNullAndEmptyArrays: true,
        },
      },
      { $set: { tunedLLMBackup: "$tuneBackup" } },
      { $unset: "tuneBackup" },
      {
        $match: {
          ...rest,
          // search参数: 在name和tunedLLM.name中OR搜索
          ...(search
            ? {
                $or: [
                  {
                    name:
                      search instanceof RegExp
                        ? { $regex: search }
                        : { $regex: search, $options: "i" },
                  },
                  {
                    "tunedLLM.name":
                      search instanceof RegExp
                        ? { $regex: search }
                        : { $regex: search, $options: "i" },
                  },
                ],
              }
            : {}),
        },
      },
    ];
  }

  async aggregateCount(query: ListCharacterQuery): Promise<number> {
    const pipeline = this.buildCharacterPipeline(query);
    const result = await this.characterModel
      .aggregate([...pipeline, { $count: "total" }])
      .exec();

    return result[0]?.total || 0;
  }

  list(query: ListCharacterQuery): Promise<CharacterDocument[]> {
    if (query.search) {
      return this.aggregate(query);
    }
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

  aggregate(query: ListCharacterQuery): Promise<CharacterDocument[]> {
    const { limit = 1000, sort, offset = 0 } = buildMongooseQuery(query);
    const pipeline = this.buildCharacterPipeline(query);

    return this.characterModel
      .aggregate([
        ...pipeline,
        { $sort: buildSortStage(sort) },
        { $skip: offset },
        { $limit: limit },
        { $addFields: { id: "$_id" } },
        { $unset: ["_id", "__v"] },
      ])
      .exec();
  }

  get(id: string): Promise<CharacterDocument> {
    return this.characterModel.findById(id).exec();
  }

  async update(
    id: string,
    updateDto: UpdateCharacterDto,
  ): Promise<CharacterDocument> {
    const updateData: any = { $set: changeDto(updateDto) };
    if (updateDto.tunedLLMBackupId === null) {
      updateData["$unset"] = { tunedLLMBackup: "" };
      delete (updateData.$set as any).tunedLLMBackup;
    }
    const updatedCharacter = await this.characterModel
      .findByIdAndUpdate(id, updateData, { new: true })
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
   * 重新统计角色关联的所有触发器数量并更新
   * @param id 角色ID
   * @returns
   */
  async updateTriggerCount(id: string) {
    // 统计与该角色关联的触发器数量
    const triggerCount = await this.triggerModel
      .countDocuments({
        target: id,
        type: {
          $in: [
            TriggerType.CHARACTER,
            TriggerType.CHARACTER_AD,
            TriggerType.CHARACTER_SKIN,
          ],
        },
      })
      .exec();

    // 更新角色的触发器数量
    return this.characterModel
      .findByIdAndUpdate(id, { $set: { triggerCount } }, { new: true })
      .exec();
  }

  /**
   * 更新小塑像数量
   * 重新统计角色关联的所有小塑像数量并更新
   * @param id 角色ID
   * @returns
   */
  async updateFigurineCount(id: string) {
    // 统计与该角色关联的小塑像数量
    const figurineCount = await this.figurineModel
      .countDocuments({
        character: id,
      })
      .exec();

    // 更新角色的小塑像数量
    return this.characterModel
      .findByIdAndUpdate(id, { $set: { figurineCount } }, { new: true })
      .exec();
  }

  async switchTunedLLM(characterId: string) {
    const character = await this.get(characterId);
    if (!character)
      throw new NotFoundException({
        code: errCodes.CHARACTER_NOT_FOUND,
        message: `Character ${characterId} not found.`,
        details: [
          {
            field: "characterId",
            message: `Character ${characterId} not found.`,
          },
        ],
      });

    // 当tunedLLMBackup 为空时不进行操作
    if (!character.tunedLLMBackup || character.tunedLLMBackup === null)
      return;

    // 交换模型和备用模型字段
    return this.characterModel
      .findByIdAndUpdate(
        characterId,
        {
          $set: {
            tunedLLM: character.tunedLLMBackup,
            tunedLLMBackup: character.tunedLLM,
          },
        },
        { new: true },
      )
      .exec();
  }
}
