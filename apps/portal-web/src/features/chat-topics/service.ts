import { pal } from "@/lib/sdk";
import type { IResponsePaginated } from "@/types/actions";

import { toChatTopic } from "./dto";

import type {
  ChatTopic,
  CreateChatTopicDto,
  ListChatTopicQuery,
  UpdateChatTopicDto,
} from "./types";

export async function listChatTopics(
  query: ListChatTopicQuery = {},
): Promise<IResponsePaginated<ChatTopic>> {
  const { limit, offset, sort, ...filter } = query;
  const res = await pal.listChatTopics({
    query: {
      _limit: limit,
      _offset: offset,
      _sort: sort,
      ...filter,
    },
  });
  const _total = res.response.headers.get("x-total-count");
  return {
    result: res.data.map(toChatTopic),
    total: _total !== null ? Number(_total) : 0,
  };
}

export async function deleteChatTopic(id: string): Promise<void> {
  const res = await pal.deleteChatTopic({
    path: {
      chatTopicId: id,
    },
  });
  return res.data;
}

export async function createChatTopic(
  dto: CreateChatTopicDto,
): Promise<ChatTopic> {
  const res = await pal.createChatTopic({
    body: dto,
  });
  return toChatTopic(res.data);
}

export async function updateChatTopic(
  id: string,
  dto: UpdateChatTopicDto,
): Promise<ChatTopic | undefined> {
  const res = await pal.updateChatTopic({
    path: {
      chatTopicId: id,
    },
    body: dto,
  });
  return toChatTopic(res.data);
}
export async function getChatTopic(chatTopicId: string): Promise<ChatTopic> {
  const res = await pal.getChatTopic({ path: { chatTopicId } });
  return toChatTopic(res.data);
}
