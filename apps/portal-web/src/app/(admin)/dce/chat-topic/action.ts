"use server";

import { revalidatePath } from "next/cache";

import { triggerErrCodes } from "@/constants";
import type { ListTunedLlmQuery } from "@/features/character";
import { listTunedLlm } from "@/features/character";
import type {
  CreateChatTopicDto,
  ListChatTopicQuery,
  UpdateChatTopicDto,
} from "@/features/chat-topics";
import {
  createChatTopic,
  deleteChatTopic,
  listChatTopics,
  updateChatTopic,
} from "@/features/chat-topics";
import {
  createTrigger,
  type CreateTriggerDto,
  deleteTrigger,
  listTriggers,
  type ListTriggersQuery,
  updateTrigger,
  type UpdateTriggerDto,
} from "@/features/trigger";
import { makeAction } from "@/lib/action";
import { permissions, routes } from "@/lib/route";

export const listAllTunedLlm = makeAction(
  async (query: ListTunedLlmQuery) => {
    const res = await listTunedLlm({
      limit: 1000,
      ...query,
    });
    return res.result;
  },
  { permission: { requiredPermissions: [permissions.dce.view] } },
);

export const listAllChatTopics = makeAction(
  async (query: ListChatTopicQuery) => {
    const res = await listChatTopics(query);
    return res;
  },
  { permission: { requiredPermissions: [permissions.dce.view] } },
);

export const deleteChatTopicsAction = makeAction(
  async (id: string) => {
    await deleteChatTopic(id);
    revalidatePath(routes.apps.dce.chatTopic.index.path, "layout");
  },
  {
    permission: {
      requiredPermissions: [permissions.dce.delete],
    },
  },
);
export const createCharacterAction = makeAction(
  async (dto: CreateChatTopicDto) => {
    const created = await createChatTopic(dto);
    revalidatePath(routes.apps.dce.chatTopic.index.path, "layout");
    return created;
  },
  {
    permission: {
      requiredPermissions: [permissions.dce.create],
    },
  },
);

export const updateChatTopicAction = makeAction(
  async (id: string, dto: UpdateChatTopicDto) => {
    const updated = await updateChatTopic(id, dto);
    revalidatePath(routes.apps.dce.chatTopic.index.path, "layout");
    return updated;
  },
  {
    permission: {
      requiredPermissions: [permissions.dce.edit],
    },
  },
);

export const listTriggersAction = makeAction(
  async (target: string, query?: ListTriggersQuery) => {
    const res = await listTriggers({
      target,
      limit: 1000,
      count: false,
      type: ["CHAT_TOPIC"],
      ...query,
    });
    return res.result;
  },
  { permission: { requiredPermissions: [permissions.dce.view] } },
);

export const deleteTriggerAction = makeAction(
  async (id: string) => {
    await deleteTrigger(id);
    revalidatePath(routes.apps.dce.chatTopic.triggerInfo.path, "layout");
  },
  {
    permission: {
      requiredPermissions: [permissions.dce.delete],
    },
  },
);

export const updateTriggerAction = makeAction(
  async (id: string, dto: UpdateTriggerDto) => {
    const updated = await updateTrigger(id, dto);
    revalidatePath(routes.apps.dce.chatTopic.triggerInfo.path, "layout");
    return updated;
  },
  {
    permission: {
      requiredPermissions: [permissions.dce.edit],
    },
    customErrorCodes: triggerErrCodes,
  },
);

export const createTriggerAction = makeAction(
  async (dto: CreateTriggerDto) => {
    const created = await createTrigger(dto);
    revalidatePath(routes.apps.dce.chatTopic.triggerInfo.path, "layout");
    return created;
  },
  {
    permission: {
      requiredPermissions: [permissions.dce.create],
    },
    customErrorCodes: triggerErrCodes,
  },
);
