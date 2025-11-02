"use server";

import { intersection, isArray } from "lodash";
import { revalidatePath } from "next/cache";

import { triggerErrCodes } from "@/constants";
import {
  chatTopicSwitchTunedLlm,
  createAccessPolicy,
  deleteAccessPolicy,
  listAccessPolicies,
  CreateAccessPolicyDto,
} from "@/features/access-policy";
import type { ListTunedLlmQuery } from "@/features/character";
import { listCharacters, listTunedLlm } from "@/features/character";
import type {
  CreateChatTopicDto,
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

import {
  ChatTopicWithExpandInfo,
  ListChatTopicsExpandQuery,
  ShelfItem,
} from "./types";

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
  async ({
    limit = 20,
    offset = 0,
    searchShelfToScopes = [],
    searchShelfToDeviceSeries = [],
    searchShelfToCharacters = [],
    ...rest
  }: ListChatTopicsExpandQuery) => {
    // 并发请求
    const [allChatTopics, apWithChatTopicResourceResp] = await Promise.all([
      listChatTopics({ ...rest, limit: 1000 }),
      listAccessPolicies({
        scopes: ["USER_SCOPE:", "DEVICE_SERIES_CODE:", "CHARACTER:"],
        resourceType: "CHAT_TOPIC",
        limit: 1000,
      }),
    ]);

    // 策略分组，避免每次 filter
    const chatTopicPolicies = apWithChatTopicResourceResp.result.reduce<
      Record<
        string,
        {
          USER_SCOPE: ShelfItem[];
          DEVICE_SERIES_CODE: ShelfItem[];
          CHARACTER: ShelfItem[];
        }
      >
    >((acc, ap) => {
      const buckets = (acc[ap.resource] ??= {
        USER_SCOPE: [],
        DEVICE_SERIES_CODE: [],
        CHARACTER: [],
      });

      switch (ap.scopeLevel) {
        case "USER_SCOPE":
          buckets.USER_SCOPE.push({
            accessPolicyId: ap.id!,
            value: ap.scope,
          });
          break;
        case "DEVICE_SERIES_CODE":
          buckets.DEVICE_SERIES_CODE.push({
            accessPolicyId: ap.id!,
            value: ap.scope,
          });
          break;
        case "CHARACTER":
          buckets.CHARACTER.push({
            accessPolicyId: ap.id!,
            value: ap.scope,
          });
          break;
        default:
          break;
      }
      return acc;
    }, {});

    // 数据合并 + 分页
    const filtered: ChatTopicWithExpandInfo[] = [];
    let total = 0;

    for (const chatTopic of allChatTopics.result) {
      const policies = chatTopicPolicies[chatTopic.id] || {
        USER_SCOPE: [],
        DEVICE_SERIES_CODE: [],
        CHARACTER: [],
      };
      const chatTopicData: ChatTopicWithExpandInfo = {
        ...chatTopic,
        shelfToScopes: policies.USER_SCOPE,
        shelfToDeviceSeries: policies.DEVICE_SERIES_CODE,
        shelfToCharacters: policies.CHARACTER,
        canShelf:
          !!chatTopic.title &&
          !!chatTopic.themeColor &&
          !!chatTopic.mediaAssets &&
          Object.keys(chatTopic.mediaAssets).length > 0,
      };

      // 过滤条件
      const isMatch =
        (searchShelfToScopes.length === 0 ||
          intersection(
            chatTopicData.shelfToScopes.map((item) => item.value),
            isArray(searchShelfToScopes)
              ? searchShelfToScopes
              : [searchShelfToScopes],
          ).length > 0) &&
        (searchShelfToDeviceSeries.length === 0 ||
          intersection(
            chatTopicData.shelfToDeviceSeries.map((item) => item.value),
            isArray(searchShelfToDeviceSeries)
              ? searchShelfToDeviceSeries
              : [searchShelfToDeviceSeries],
          ).length > 0) &&
        (searchShelfToCharacters.length === 0 ||
          intersection(
            chatTopicData.shelfToCharacters.map((item) => item.value),
            isArray(searchShelfToCharacters)
              ? searchShelfToCharacters
              : [searchShelfToCharacters],
          ).length > 0);

      if (isMatch) {
        total++;
        // 只 push 分页范围内的
        if (filtered.length < limit && total > offset) {
          filtered.push(chatTopicData);
        }
      }
    }

    return {
      result: filtered,
      total,
    };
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
export const createChatTopicAction = makeAction(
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
    revalidatePath(routes.apps.dce.chatTopic.index.path, "layout");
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
    revalidatePath(routes.apps.dce.chatTopic.index.path, "layout");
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
    revalidatePath(routes.apps.dce.chatTopic.index.path, "layout");
    return created;
  },
  {
    permission: {
      requiredPermissions: [permissions.dce.create],
    },
    customErrorCodes: triggerErrCodes,
  },
);

/**
 * 获取全部的 角色 列表
 * @returns Promise 返回 Characters 列表
 */
export const fetchAllCharactersAction = makeAction(
  async (keywords?: string) => {
    const characters = await listCharacters({
      limit: 1000,
      name_like: keywords || undefined,
    });
    return characters;
  },
  {
    permission: {
      requiredPermissions: [permissions.dce.view],
    },
  },
);

/**
 * 获取某个聊天主题在所有 角色 下的访问策略
 * @returns Promise 返回访问策略列表
 */
export const fetchAllAccessPolicyByChatTopicAction = makeAction(
  async (chatTopicId: string) => {
    const policies = await listAccessPolicies({
      limit: 1000,
      count: false,
      resourceType: "CHAT_TOPIC",
      resource: chatTopicId,
      scopes: ["CHARACTER"],
    });
    return policies;
  },
  {
    permission: {
      requiredPermissions: [permissions.dce.view],
    },
  },
);

/**
 * 创建聊天主题的访问策略
 * @param chatTopicId - 聊天主题 ID
 * @param scope - 角色 ID
 * @param displayOrder - 显示顺序
 * @returns Promise 返回创建的访问策略
 */
export const createChatTopicAccessPolicyForCharacterAction = makeAction(
  async (chatTopicId: string, scope: string, displayOrder: number) => {
    const created = await createAccessPolicy({
      resourceType: "CHAT_TOPIC",
      resource: chatTopicId,
      scopeLevel: "CHARACTER",
      scope,
      displayOrder,
    });
    return created;
  },
  {
    permission: {
      requiredPermissions: [permissions.dce.shelf],
    },
  },
);

/**
 * 删除聊天主题的访问策略
 * @param id - 访问策略 ID
 * @returns Promise 返回删除操作结果
 */
export const deleteChatTopicAccessPolicyAction = makeAction(
  async (id: string) => {
    await deleteAccessPolicy(id);
    return { success: true };
  },
  {
    permission: {
      requiredPermissions: [permissions.dce.shelf],
    },
  },
);

/**
 * 聊天主题切换模型
 * @param id
 * @returns Promise 结果
 */
export const chatTopicSwitchModelAction = makeAction(
  async (id: string) => {
    await chatTopicSwitchTunedLlm(id);
    revalidatePath(routes.apps.dce.chatTopic.index.path);
    return { success: true };
  },
  {
    permission: {
      requiredPermissions: [permissions.dce.switch],
    },
  },
);

/**
 * 创建访问策略
 * @param dto - 创建访问策略所需的参数
 * @returns Promise 返回创建的访问策略
 */
export const createAccessPolicyAction = makeAction(
  async (dto: CreateAccessPolicyDto) => {
    const created = await createAccessPolicy(dto);
    revalidatePath(routes.apps.dce.chatTopic.index.path, "layout");
    return created;
  },
  {
    permission: {
      requiredPermissions: [permissions.dce.edit],
    },
  },
);

/**
 * 删除访问策略
 * @param id - 访问策略 ID
 * @returns Promise 返回删除操作结果
 */
export const deleteAccessPolicyAction = makeAction(
  async (id: string) => {
    await deleteAccessPolicy(id);
    revalidatePath(routes.apps.dce.chatTopic.index.path, "layout");
    return { success: true };
  },
  {
    permission: {
      requiredPermissions: [permissions.dce.edit],
    },
  },
);
