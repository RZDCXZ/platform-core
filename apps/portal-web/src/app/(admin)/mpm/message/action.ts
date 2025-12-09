"use server";

import { revalidatePath } from "next/cache";

import { messageErrCodes } from "@/constants";
import type {
  CreateMessageDto,
  UpdateMessageDto,
  ListMessagesQuery,
} from "@/features/push/message";
import {
  listMessages,
  getMessageWithExpandInfo,
  createMessage,
  updateMessage,
  deleteMessage,
} from "@/features/push/message";
import { getPushProject } from "@/features/push/project";
import { makeAction } from "@/lib/action";
import { permissions, routes } from "@/lib/route";

export const listMessagesAction = makeAction(
  async (query: ListMessagesQuery & { key?: string }) => {
    const { key, ...restQuery } = query;

    // 如果没有 key，返回空列表
    if (!key) {
      return { result: [], total: 0 };
    }

    // 通过 key 获取项目信息
    let projectId: string | undefined;
    try {
      const project = await getPushProject(`key:${key}`);
      projectId = project?.id;
    } catch {
      // 获取失败，返回空列表
      return { result: [], total: 0 };
    }

    if (!projectId) {
      return { result: [], total: 0 };
    }

    return await listMessages({ ...restQuery, projectId });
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
    const message = await getMessageWithExpandInfo(id);
    return message;
  },
  {
    permission: {
      requiredPermissions: [permissions.mpm.message.view],
    },
  },
);

export const updateMessageAction = makeAction(
  async (id: string, data: UpdateMessageDto) => {
    const result = await updateMessage(id, data);
    revalidatePath(routes.apps.mpm.message.index.path, "layout");
    return result;
  },
  {
    permission: {
      requiredPermissions: [permissions.mpm.message.edit],
    },
    customErrorCodes: messageErrCodes,
  },
);
