import { Injectable, NotFoundException } from "@nestjs/common";
import { EventEmitter2 } from "@nestjs/event-emitter";
import { InjectModel } from "@nestjs/mongoose";
import { Model } from "mongoose";

import { errCodes } from "src/common";
import {
  EVENT_VOICE_CREATED,
  EVENT_VOICE_DELETED,
  EVENT_VOICE_UPDATED,
} from "src/config/constants";
import { buildMongooseQuery } from "src/lib/mongoose-helper";

import { CreateVoiceDto } from "./dto/create-voice.dto";
import { ListVoiceQuery } from "./dto/list-voice.dto";
import { UpdateVoiceDto } from "./dto/update-voice.dto";
import { Voice, VoiceDocument } from "./entities/voice.entity";
import {
  VoiceCreatedEvent,
  VoiceDeletedEvent,
  VoiceUpdatedEvent,
} from "./voice.events";

const changeDto = (obj: CreateVoiceDto | UpdateVoiceDto | ListVoiceQuery) => {
  const { ttsModelId, ttsModelBackupId, labelIds, ...rest } = obj;
  return {
    ...rest,
    ...(ttsModelId && { ttsModel: ttsModelId }),
    ...(ttsModelBackupId && { ttsModelBackup: ttsModelBackupId }),
    ...(labelIds && { labels: labelIds }),
  };
};

const changeQueryDto = (obj: ListVoiceQuery) => {
  const {
    search: _search,
    ...rest
  } = obj;
  return changeDto(rest);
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

@Injectable()
export class VoiceService {
  constructor(
    private readonly eventEmitter: EventEmitter2,
    @InjectModel(Voice.name) private readonly VoiceModel: Model<VoiceDocument>,
  ) {}

  async create(createDto: CreateVoiceDto) {
    const createdVoice = new this.VoiceModel(changeDto(createDto));
    await createdVoice.save();

    this.eventEmitter.emit(
      EVENT_VOICE_CREATED,
      new VoiceCreatedEvent(createdVoice),
    );

    return createdVoice;
  }

  count(query: ListVoiceQuery): Promise<number> {
    if (query.search) {
      return this.aggregateCount(query);
    }
    const { filter } = buildMongooseQuery(changeQueryDto(query));
    return this.VoiceModel.countDocuments(filter).exec();
  }

  /**
   * 构建声音聚合管道的公共部分
   */
  private buildVoicePipeline(query: ListVoiceQuery) {
    const { filter } = buildMongooseQuery(query);
    const { search, ...rest } = filter;

    return [
      {
        $lookup: {
          from: "ttsmodels",
          let: { ttsModelId: { $toObjectId: "$ttsModel" } },
          pipeline: [{ $match: { $expr: { $eq: ["$_id", "$$ttsModelId"] } } }],
          as: "tts",
        },
      },
      {
        $unwind: {
          path: "$tts",
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $set: { ttsModel: "$tts" },
      },
      {
        $unset: "tts",
      },
      {
        $lookup: {
          from: "ttsmodels",
          let: { ttsModelBackupId: { $toObjectId: "$ttsModelBackup" } },
          pipeline: [
            { $match: { $expr: { $eq: ["$_id", "$$ttsModelBackupId"] } } },
          ],
          as: "ttsBackup",
        },
      },
      { $unwind: { path: "$ttsBackup", preserveNullAndEmptyArrays: true } },
      { $set: { ttsModelBackup: "$ttsBackup" } },
      { $unset: "ttsBackup" },
      {
        $match: {
          ...rest,
          // search参数: 在name和ttsModel.name中OR搜索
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
                    "ttsModel.name":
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

  async aggregateCount(query: ListVoiceQuery): Promise<number> {
    const pipeline = this.buildVoicePipeline(query);
    const result = await this.VoiceModel.aggregate([
      ...pipeline,
      { $count: "total" },
    ]).exec();

    return result[0]?.total || 0;
  }

  list(query: ListVoiceQuery): Promise<VoiceDocument[]> {
    if (query.search) {
      return this.aggregate(query);
    }
    const {
      limit = 10,
      sort,
      offset = 0,
      filter,
    } = buildMongooseQuery(changeQueryDto(query));
    return this.VoiceModel.find(filter)
      .sort(sort)
      .skip(offset)
      .limit(limit)
      .exec();
  }
  aggregate(query: ListVoiceQuery): Promise<VoiceDocument[]> {
    const { limit = 1000, sort, offset = 0 } = buildMongooseQuery(query);
    const pipeline = this.buildVoicePipeline(query);

    return this.VoiceModel.aggregate([
      ...pipeline,
      { $sort: buildSortStage(sort) },
      { $skip: offset },
      { $limit: limit },
      { $addFields: { id: "$_id" } },
      { $unset: ["_id", "__v"] },
    ]).exec();
  }

  get(id: string): Promise<VoiceDocument> {
    return this.VoiceModel.findById(id).exec();
  }

  async update(id: string, updateDto: UpdateVoiceDto): Promise<VoiceDocument> {
    // 判断 `showcaseAudio` 是否为 null 或空字符串
    const updateData: any = { $set: changeDto(updateDto) };
    if (updateDto.showcaseAudio === null || updateDto.showcaseAudio === "") {
      updateData["$unset"] = { showcaseAudio: "" }; // 使用 `$unset` 移除 `showcaseAudio` 字段
      delete (updateData.$set as any).showcaseAudio; // 删除原始的 `showcaseAudio` 字段以避免冲突
    }
    if (updateDto.ttsModelBackupId === null) {
      updateData["$unset"] = { ttsModelBackup: "" };
      delete (updateData.$set as any).ttsModelBackup;
    }
    const updatedVoice = await this.VoiceModel.findByIdAndUpdate(
      id,
      updateData,
      {
        new: true,
      },
    ).exec();

    this.eventEmitter.emit(
      EVENT_VOICE_UPDATED,
      new VoiceUpdatedEvent(updatedVoice),
    );

    return updatedVoice;
  }

  async delete(id: string) {
    const result = await this.VoiceModel.findByIdAndDelete(id).exec();

    this.eventEmitter.emit(EVENT_VOICE_DELETED, new VoiceDeletedEvent(id));

    return result;
  }

  /**
   * 交换字段TtsModel
   * @param voiceId 声音ID
   * @returns
   */
  async switchTtsModel(voiceId: string) {
    const voice = await this.get(voiceId);
    if (!voice)
      throw new NotFoundException({
        code: errCodes.VOICE_NOT_FOUND,
        message: `Voice ${voiceId} not found.`,
        details: [
          {
            field: "voiceId",
            message: `Voice ${voiceId} not found.`,
          },
        ],
      });
    // 当ttsModelBackup 为空时不进行操作
    if (!voice.ttsModelBackup || voice.ttsModelBackup === null) return;

    // 交换模型和备用模型字段
    return this.VoiceModel.findByIdAndUpdate(
      voiceId,
      {
        $set: {
          ttsModel: voice.ttsModelBackup,
          ttsModelBackup: voice.ttsModel,
        },
      },
      { new: true },
    ).exec();
  }
}
