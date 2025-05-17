import {
  getChatTopic,
  listChatTopics,
  ListChatTopicsData,
} from "@haivivi/pal-sdk-ts-fetch";
import { Injectable } from "@nestjs/common";

import { PalAppListChatTopicQuery } from "./dto/list-chat-topic.dto";
import { PalAppChatTopic } from "./entities/chat-topic.entity";

@Injectable()
export class ChatTopicService {
  async list(query: PalAppListChatTopicQuery) {
    const res = await listChatTopics({
      query,
    } as ListChatTopicsData);
    const list = res.data.map((chatTopic) =>
      PalAppChatTopic.transToInstance(chatTopic),
    );
    const count = Number(res.response.headers.get("x-total-count"));
    return {
      list,
      count,
    };
  }

  async get(id: string): Promise<PalAppChatTopic> {
    const res = await getChatTopic({
      path: {
        chatTopicId: id,
      },
    });
    return PalAppChatTopic.transToInstance(res.data);
  }
}
