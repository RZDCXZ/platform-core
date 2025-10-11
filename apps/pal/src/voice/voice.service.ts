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
  const { ttsModelId, ttsModelIdBackupId, labelIds, ...rest } = obj;
  return {
    ...rest,
    ...(ttsModelId && { ttsModel: ttsModelId }),
    ...(ttsModelIdBackupId && { ttsModelIdBackup: ttsModelIdBackupId }),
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
    const { filter } = buildMongooseQuery(changeDto(query));
    return this.VoiceModel.countDocuments(filter).exec();
  }

  list(query: ListVoiceQuery): Promise<VoiceDocument[]> {
    if (query.ttsModelName_like || query.name_like) {
      return this.aggregate(query);
    }
    const {
      limit = 10,
      sort,
      offset = 0,
      filter,
    } = buildMongooseQuery(changeDto(query));
    return this.VoiceModel.find(filter)
      .sort(sort)
      .skip(offset)
      .limit(limit)
      .exec();
  }
  aggregate(query: ListVoiceQuery): Promise<VoiceDocument[]> {
    const {
      limit = 1000,
      sort,
      offset = 0,
      filter,
    } = buildMongooseQuery(query);
    const { ttsModelName, name, ...rest } = filter;
    return this.VoiceModel.aggregate([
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
        },
      },
      // 用 tts 替换 ttsModel
      {
        $set: { ttsModel: "$tts" },
      },
      // 移除 tts
      {
        $unset: "tts",
      },
      // 备用模型
      {
        $lookup: {
          from: "ttsmodels",
          let: { ttsModelIdBackupId: { $toObjectId: "$ttsModelIdBackup" } },
          pipeline: [
            { $match: { $expr: { $eq: ["$_id", "$$ttsModelIdBackupId"] } } },
          ],
          as: "ttsBackup",
        },
      },
      { $unwind: { path: "$ttsBackup", preserveNullAndEmptyArrays: true } },
      { $set: { ttsModelIdBackup: "$ttsBackup" } },
      { $unset: "ttsBackup" },
      {
        $match: {
          ...rest,
          ...(ttsModelName || name
            ? {
                $or: [
                  ...(ttsModelName
                    ? [
                        {
                          "ttsModel.name":
                            ttsModelName instanceof RegExp
                              ? { $regex: ttsModelName }
                              : { $regex: ttsModelName, $options: "i" },
                        },
                      ]
                    : []),
                  ...(name
                    ? [
                        {
                          name:
                            name instanceof RegExp
                              ? { $regex: name }
                              : { $regex: name, $options: "i" },
                        },
                      ]
                    : []),
                ],
              }
            : {}),
        },
      },
      { $sort: buildSortStage(sort) },
      { $skip: offset },
      { $limit: limit },
      { $addFields: { id: "$_id" } },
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
    if (updateDto.ttsModelIdBackupId === null) {
      updateData["$unset"] = { ttsModelIdBackup: "" };
      delete (updateData.$set as any).ttsModelIdBackup;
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
    // 当ttsModelIdBackup 为空时不进行操作
    if (!voice.ttsModelIdBackup || voice.ttsModelIdBackup === null) return;

    // 交换模型和备用模型字段
    return this.VoiceModel.findByIdAndUpdate(
      voiceId,
      {
        $set: {
          ttsModel: voice.ttsModelIdBackup,
          ttsModelIdBackup: voice.ttsModel,
        },
      },
      { new: true },
    ).exec();
  }
}
