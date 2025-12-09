"use server";

import { getCharacter } from "@/features/character";
import { getChatTopic } from "@/features/chat-topics";
import { push } from "@/lib/sdk";
import type { IResponsePaginated } from "@/types/actions";

import type {
  ListMessagesQuery,
  Message,
  CreateMessageDto,
  UpdateMessageDto,
  MessageWithExpandInfo,
  DigitalContentInfo,
  MessageDigitalContent,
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

export async function getMessageWithExpandInfo(
  id: string,
): Promise<MessageWithExpandInfo> {
  const res = await push.getMessage({
    path: { messageId: id },
  });
  const message = res.data as Message;
  const digitalContentInfos: DigitalContentInfo[] = [];
  if (message.digitalContents && message.digitalContents.length > 0) {
    const results = await Promise.all(
      message.digitalContents.map(
        async (digitalContent: MessageDigitalContent) => {
          const info: DigitalContentInfo = { ...digitalContent };

          try {
            if (digitalContent.type === "CHARACTOR") {
              info.character = await getCharacter(digitalContent.resource);
            } else if (digitalContent.type === "CHAT_TOPIC") {
              info.chatTopic = await getChatTopic(digitalContent.resource);
            }
          } catch (error) {
            console.error(error);
          }
          return info;
        },
      ),
    );
    digitalContentInfos.push(...results);
  }

  return {
    ...message,
    digitalContentInfos,
  };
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
