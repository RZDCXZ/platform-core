import {
  getChatTopic,
  listAccessPolicy,
  ListAccessPolicyData,
} from "@haivivi/pal-sdk-ts-fetch";
import { Injectable } from "@nestjs/common";

import { PalAppListChatTopicQuery } from "./dto/list-chat-topic.dto";
import { PalAppChatTopic } from "./entities/chat-topic.entity";

export type ListCharacterChatTopicResult = {
  list: PalAppChatTopic[];
  count: number;
};

@Injectable()
export class ChatTopicService {
  async list(
    query: PalAppListChatTopicQuery,
  ): Promise<ListCharacterChatTopicResult> {
    const { characterId, ...rest } = query;
    const accessPoliciesRes = await listAccessPolicy({
      query: {
        scopes: [`CHARACTER:${characterId}`],
        resourceType: "CHAT_TOPIC",
        populate: true,
        ...rest,
      } as ListAccessPolicyData,
    });

    const list = accessPoliciesRes.data.map(({ chatTopic }) => chatTopic);
    const count = Number(
      accessPoliciesRes.response.headers.get("x-total-count"),
    );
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
