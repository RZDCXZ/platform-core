import { Injectable, NotFoundException } from "@nestjs/common";
import { EventEmitter2 } from "@nestjs/event-emitter";
import { InjectModel } from "@nestjs/mongoose";
import { Model } from "mongoose";

import { errCodes } from "src/common";
import {
  EVENT_CHAT_TOPIC_CREATED,
  EVENT_CHAT_TOPIC_DELETED,
  EVENT_CHAT_TOPIC_UPDATED,
} from "src/config/constants";
import { buildMongooseQuery } from "src/lib/mongoose-helper";
import {
  Trigger,
  TriggerDocument,
  TriggerType,
} from "src/trigger/entities/trigger.entity";

import {
  ChatTopicCreatedEvent,
  ChatTopicDeletedEvent,
  ChatTopicUpdatedEvent,
} from "./chat-topic.events";
import { CreateChatTopicDto } from "./dto/create-chat-topic.dto";
import { ListChatTopicQuery } from "./dto/list-chat-topic.dto";
import { UpdateChatTopicDto } from "./dto/update-chat-topic.dto";
import { ChatTopic, ChatTopicDocument } from "./entities/chat-topic.entity";

const changeDto = (
  obj: CreateChatTopicDto | UpdateChatTopicDto | ListChatTopicQuery,
) => {
  const { tunedLLMId, tunedLLMIdBackupId, labelIds, ...rest } = obj;
  return {
    ...rest,
    ...(tunedLLMId && { tunedLLM: tunedLLMId }),
    ...(tunedLLMIdBackupId && { tunedLLMIdBackup: tunedLLMIdBackupId }),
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
export class ChatTopicService {
  constructor(
    private readonly eventEmitter: EventEmitter2,
    @InjectModel(ChatTopic.name)
    private readonly chatTopicModel: Model<ChatTopicDocument>,
    @InjectModel(Trigger.name)
    private readonly triggerModel: Model<TriggerDocument>,
  ) {}

  async create(createDto: CreateChatTopicDto) {
    const createdChatTopic = new this.chatTopicModel(changeDto(createDto));
    await createdChatTopic.save();

    this.eventEmitter.emit(
      EVENT_CHAT_TOPIC_CREATED,
      new ChatTopicCreatedEvent(createdChatTopic),
    );

    return createdChatTopic;
  }

  count(query: ListChatTopicQuery): Promise<number> {
    const { filter } = buildMongooseQuery(changeDto(query));
    return this.chatTopicModel.countDocuments(filter).exec();
  }

  list(query: ListChatTopicQuery): Promise<ChatTopicDocument[]> {
    if (query.tunedLLMName_like || query.title_like) {
      return this.aggregate(query);
    }
    const {
      limit = 10,
      sort,
      offset = 0,
      filter,
    } = buildMongooseQuery(changeDto(query));
    return this.chatTopicModel
      .find(filter)
      .sort(sort)
      .skip(offset)
      .limit(limit)
      .exec();
  }

  aggregate(query: ListChatTopicQuery): Promise<ChatTopicDocument[]> {
    const {
      limit = 1000,
      sort,
      offset = 0,
      filter,
    } = buildMongooseQuery(query);
    const { tunedLLMName, title, ...rest } = filter;
    return this.chatTopicModel
      .aggregate([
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
          },
        },
        // 用 tune 替换 tunedLLM
        {
          $set: { tunedLLM: "$tune" },
        },
        // 移除 tune
        {
          $unset: "tune",
        },
        // 备用模型
        {
          $lookup: {
            from: "tunedllms",
            let: { tunedLLMIdBackupId: { $toObjectId: "$tunedLLMIdBackup" } },
            pipeline: [
              { $match: { $expr: { $eq: ["$_id", "$$tunedLLMIdBackupId"] } } },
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
        { $set: { tunedLLMIdBackup: "$tuneBackup" } },
        { $unset: "tuneBackup" },
        {
          $match: {
            ...rest,
            ...(tunedLLMName || title
              ? {
                  $or: [
                    ...(tunedLLMName
                      ? [
                          {
                            "tunedLLM.name":
                              tunedLLMName instanceof RegExp
                                ? { $regex: tunedLLMName }
                                : { $regex: tunedLLMName, $options: "i" },
                          },
                        ]
                      : []),
                    ...(title
                      ? [
                          {
                            title:
                              title instanceof RegExp
                                ? { $regex: title }
                                : { $regex: title, $options: "i" },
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
      ])
      .exec();
  }

  get(id: string): Promise<ChatTopicDocument> {
    return this.chatTopicModel.findById(id).exec();
  }

  async update(
    id: string,
    updateDto: UpdateChatTopicDto,
  ): Promise<ChatTopicDocument> {
    const updateData: any = { $set: changeDto(updateDto) };
    if (updateDto.tunedLLMIdBackupId === null) {
      updateData["$unset"] = { tunedLLMIdBackup: "" };
      delete (updateData.$set as any).tunedLLMIdBackup;
    }
    const updatedChatTopic = await this.chatTopicModel
      .findByIdAndUpdate(id, updateData, {
        new: true,
      })
      .exec();
    this.eventEmitter.emit(
      EVENT_CHAT_TOPIC_UPDATED,
      new ChatTopicUpdatedEvent(updatedChatTopic),
    );
    return updatedChatTopic;
  }

  async delete(id: string) {
    const result = await this.chatTopicModel.findByIdAndDelete(id).exec();
    this.eventEmitter.emit(
      EVENT_CHAT_TOPIC_DELETED,
      new ChatTopicDeletedEvent(id),
    );
    return result;
  }

  updateVirtualDeviceCount(id: string, count: number) {
    return this.chatTopicModel
      .findByIdAndUpdate(
        id,
        { $inc: { virtualDeviceCount: count } },
        { new: true },
      )
      .exec();
  }

  /**
   * 更新触发器数量
   * 重新统计聊天主题关联的所有触发器数量并更新
   * @param id 聊天主题ID
   * @returns
   */
  async updateTriggerCount(id: string) {
    // 统计与该聊天主题关联的触发器数量
    const triggerCount = await this.triggerModel
      .countDocuments({
        target: id,
        type: TriggerType.CHAT_TOPIC,
      })
      .exec();

    // 更新聊天主题的触发器数量
    return this.chatTopicModel
      .findByIdAndUpdate(id, { $set: { triggerCount } }, { new: true })
      .exec();
  }
  /**
   * 交换字段tunedLLMId
   * @param chatTopicId 聊天主题ID
   * @returns
   */
  async switchTunedLLM(chatTopicId: string) {
    const chatTopic = await this.get(chatTopicId);
    if (!chatTopic)
      throw new NotFoundException({
        code: errCodes.CHAT_TOPIC_NOT_FOUND,
        message: `ChatTopic ${chatTopicId} not found.`,
        details: [
          {
            field: "chatTopicId",
            message: `ChatTopic ${chatTopicId} not found.`,
          },
        ],
      });

    // 当tunedLLMIdBackup 为空时不进行操作
    if (!chatTopic.tunedLLMIdBackup || chatTopic.tunedLLMIdBackup === null)
      return;

    // 交换模型和备用模型字段
    return this.chatTopicModel
      .findByIdAndUpdate(
        chatTopicId,
        {
          $set: {
            tunedLLM: chatTopic.tunedLLMIdBackup,
            tunedLLMIdBackup: chatTopic.tunedLLM,
          },
        },
        { new: true },
      )
      .exec();
  }
}
