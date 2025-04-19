'use server';

import { revalidatePath } from 'next/cache';

import type { ListTunedLlmQuery } from '@/features/character';
import { listTunedLlm } from '@/features/character';
import type {
  CreateChatTopicDto,
  ListChatTopicQuery,
  UpdateChatTopicDto,
} from '@/features/chat-topics';
import {
  createChatTopic,
  deleteChatTopic,
  listChatTopics,
  updateChatTopic,
} from '@/features/chat-topics';
import { makeAction } from '@/lib/action';
import { permissions, routes } from '@/lib/routes';

export const listAllTunedLlm = makeAction(
  async (query: ListTunedLlmQuery) => {
    const res = await listTunedLlm({ limit: 1000, ...query });
    return res.result;
  },
  { permission: { requiredRoles: [...permissions.dce.view] } },
);

export const listAllChatTopics = makeAction(
  async (query: ListChatTopicQuery) => {
    const res = await listChatTopics(query);
    return res;
  },
  { permission: { requiredRoles: [...permissions.dce.view] } },
);

export const deleteChatTopicsAction = makeAction(
  async (id: string) => {
    await deleteChatTopic(id);
    revalidatePath(routes.apps.dce.chatTopic.index.path, 'layout');
  },
  {
    permission: {
      requiredRoles: permissions.dce.delete,
    },
  },
);
export const createCharacterAction = makeAction(
  async (dto: CreateChatTopicDto) => {
    const created = await createChatTopic(dto);
    revalidatePath(routes.apps.dce.chatTopic.index.path, 'layout');
    return created;
  },
  {
    permission: {
      requiredRoles: permissions.dce.create,
    },
  },
);

export const updateChatTopicAction = makeAction(
  async (id: string, dto: UpdateChatTopicDto) => {
    const updated = await updateChatTopic(id, dto);
    revalidatePath(routes.apps.dce.chatTopic.index.path, 'layout');
    return updated;
  },
  {
    permission: {
      requiredRoles: permissions.dce.edit,
    },
  },
);
