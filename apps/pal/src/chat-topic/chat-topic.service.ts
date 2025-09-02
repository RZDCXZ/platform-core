import { Injectable } from "@nestjs/common";
import { EventEmitter2 } from "@nestjs/event-emitter";
import { InjectModel } from "@nestjs/mongoose";
import { Model } from "mongoose";

import {
  EVENT_CHAT_TOPIC_CREATED,
  EVENT_CHAT_TOPIC_DELETED,
  EVENT_CHAT_TOPIC_UPDATED,
} from "src/config/constants";
import { buildMongooseQuery } from "src/lib/mongoose-helper";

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
  const { tunedLLMId, labelIds, ...rest } = obj;
  return {
    ...rest,
    ...(tunedLLMId && { tunedLLM: tunedLLMId }),
    ...(labelIds && { labels: labelIds }),
  };
};

@Injectable()
export class ChatTopicService {
  constructor(
    private readonly eventEmitter: EventEmitter2,
    @InjectModel(ChatTopic.name)
    private readonly chatTopicModel: Model<ChatTopicDocument>,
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

  get(id: string): Promise<ChatTopicDocument> {
    return this.chatTopicModel.findById(id).exec();
  }

  async update(
    id: string,
    updateDto: UpdateChatTopicDto,
  ): Promise<ChatTopicDocument> {
    const updatedChatTopic = await this.chatTopicModel
      .findByIdAndUpdate(id, changeDto(updateDto), {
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

  updateTriggerCount(id: string, count: number) {
    return this.chatTopicModel
      .findByIdAndUpdate(id, { $inc: { triggerCount: count } }, { new: true })
      .exec();
  }
}
