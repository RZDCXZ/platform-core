"use server";

import { revalidatePath } from "next/cache";

import { messageErrCodes } from "@/constants";
import type { CreateMessageDto, ListMessagesQuery } from "@/features/message";
import {
  listMessages,
  getMessage,
  createMessage,
  deleteMessage,
} from "@/features/message";
import { getPortalPushConfig } from "@/features/portal-website-config";
import { makeAction } from "@/lib/action";
import { permissions, routes } from "@/lib/route";

export const listMessagesAction = makeAction(
  async (query: ListMessagesQuery) => {
    const pushConfig = await getPortalPushConfig();
    if (!pushConfig) {
      return { result: [], total: 0 };
    }
    return await listMessages({ ...query, projectId: pushConfig?.projectId });
  },
  {
    permission: {
      requiredPermissions: [permissions.mpm.message.view],
    },
  },
);

export const createMessageAction = makeAction(
  async (data: CreateMessageDto) => {
    const result = await createMessage(data);
    revalidatePath(routes.apps.mpm.message.index.path, "layout");
    return result;
  },
  {
    permission: {
      requiredPermissions: [permissions.mpm.message.create],
    },
    customErrorCodes: messageErrCodes,
  },
);

export const deleteMessageAction = makeAction(
  async (id: string) => {
    await deleteMessage(id);
    revalidatePath(routes.apps.mpm.message.index.path, "layout");
  },
  {
    permission: {
      requiredPermissions: [permissions.mpm.message.delete],
    },
  },
);

export const getMessageAction = makeAction(
  async (id: string) => {
    const message = await getMessage(id);
    return message;
  },
  {
    permission: {
      requiredPermissions: [permissions.mpm.message.view],
    },
  },
);
