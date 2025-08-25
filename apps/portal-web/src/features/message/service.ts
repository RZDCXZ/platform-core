"use server";

import { push } from "@/lib/sdk";
import type { IResponsePaginated } from "@/types/actions";

import type {
  ListMessagesQuery,
  Message,
  CreateMessageDto,
  UpdateMessageDto,
} from "./types";

export async function listMessages(
  query: ListMessagesQuery = {},
): Promise<IResponsePaginated<Message>> {
  const { limit, offset, sort, ...filter } = query;
  const res = await push.listMessage({
    query: {
      _limit: limit,
      _offset: offset,
      _sort: sort,
      ...filter,
    },
  });
  const _total = res.response.headers.get("x-total-count");
  return {
    result: res.data,
    total: _total !== null ? Number(_total) : 0,
  };
}

export async function createMessage(data: CreateMessageDto): Promise<Message> {
  const res = await push.createMessage({
    body: data,
  });
  return res.data;
}

export async function deleteMessage(id: string): Promise<void> {
  await push.deleteMessage({
    path: { messageId: id },
    body: {},
  });
}

export async function getMessage(id: string): Promise<Message> {
  const res = await push.getMessage({
    path: { messageId: id },
  });
  return res.data;
}

export async function updateMessage(
  id: string,
  data: UpdateMessageDto,
): Promise<Message> {
  const res = await push.updateMessage({
    path: { messageId: id },
    body: data,
  });
  return res.data;
}

export async function suggestMessageTags(projectId: string): Promise<string[]> {
  const res = await push.suggestTags({
    query: {
      projectId,
      _limit: 1000,
    },
  });
  return res.data;
}
