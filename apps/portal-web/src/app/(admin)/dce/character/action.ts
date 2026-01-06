"use server";

import { intersection, isArray } from "lodash";
import { revalidatePath } from "next/cache";

import { triggerErrCodes } from "@/constants";
import {
  createAccessPolicy,
  CreateAccessPolicyDto,
  deleteAccessPolicy,
  listAccessPolicies,
} from "@/features/access-policy";
import type {
  CreateCharacterDto,
  UpdateCharacterDto,
} from "@/features/character";
import {
  characterSwitchTunedLlm,
  characterSwitchVoice,
  createCharacter,
  deleteCharacter,
  getCharacterRaw,
  listCharacters,
  updateCharacter,
} from "@/features/character";
import { listChatTopics } from "@/features/chat-topics";
import { listDeviceSeries } from "@/features/device-series";
import {
  listFigurines,
  createFigurine,
  updateFigurine,
  deleteFigurine,
  type ListFigurinesQuery,
  type UpdateFigurineDto,
  type CreateFigurineDto,
} from "@/features/figurine";
import { listScopes } from "@/features/namespace";
import { listTags, ListTagsQuery } from "@/features/tag";
import {
  createTrigger,
  deleteTrigger,
  listTriggers,
  type ListTriggersQuery,
  updateTrigger,
  type UpdateTriggerDto,
  type CreateTriggerDto,
} from "@/features/trigger";
import { listTunedLlm, ListTunedLlmQuery } from "@/features/tuned-llm";
import { listVoices } from "@/features/voice";
import { makeAction } from "@/lib/action";
import { permissions, routes } from "@/lib/route";

import {
  CharacterWithExpandInfo,
  ListCharactersExpandQuery,
  ShelfItem,
} from "./types";

export const listAllTags = makeAction(
  async (query: ListTagsQuery) => {
    const res = await listTags({
      limit: 1000,
      ...query,
    });
    return res.result;
  },
  { permission: { requiredPermissions: [permissions.dce.view] } },
);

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

export const listAllCharacters = makeAction(
  async ({
    limit = 20,
    offset = 0,
    searchShelfByChatTopics = [],
    searchShelfByVoices = [],
    searchShelfToDeviceSeries = [],
    searchShelfToScopes = [],
    ...rest
  }: ListCharactersExpandQuery) => {
    // 并发请求
    const [
      allCharacters,
      apWithCharacterResourceResp,
      apWithChatTopicResourceResp,
      apWithVoiceResourceResp,
    ] = await Promise.all([
      listCharacters({ ...rest, limit: 1000 }),
      listAccessPolicies({
        scopes: ["USER_SCOPE:", "DEVICE_SERIES_CODE:"],
        resourceType: "CHARACTER",
        limit: 1000,
      }),
      listAccessPolicies({
        scopes: ["CHARACTER:"],
        resourceType: "CHAT_TOPIC",
        limit: 1000,
      }),
      listAccessPolicies({
        scopes: ["CHARACTER:"],
        resourceType: "VOICE",
        limit: 1000,
      }),
    ]);

    // 策略分组，避免每次 filter
    const characterPolicies = apWithCharacterResourceResp.result.reduce<
      Record<
        string,
        {
          USER_SCOPE: ShelfItem[];
          DEVICE_SERIES_CODE: ShelfItem[];
        }
      >
    >((acc, ap) => {
      const buckets = (acc[ap.resource] ??= {
        USER_SCOPE: [],
        DEVICE_SERIES_CODE: [],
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
        default:
          // 其它 level（比如 'CHARACTER'）这里不处理
          break;
      }
      return acc;
    }, {});

    const chatTopicPolicies = apWithChatTopicResourceResp.result.reduce<
      Record<string, ShelfItem[]>
    >((acc, ap) => {
      (acc[ap.scope] ||= []).push({
        accessPolicyId: ap.id!,
        value: ap.resource,
      });
      return acc;
    }, {});

    const voicePolicies = apWithVoiceResourceResp.result.reduce<
      Record<string, ShelfItem[]>
    >((acc, ap) => {
      (acc[ap.scope] ||= []).push({
        accessPolicyId: ap.id!,
        value: ap.resource,
      });
      return acc;
    }, {});

    // 过滤 + 分页，一次循环解决
    const filtered: CharacterWithExpandInfo[] = [];
    let total = 0;

    for (const character of allCharacters.result) {
      const policies = characterPolicies[character.id] || {
        USER_SCOPE: [],
        DEVICE_SERIES_CODE: [],
      };
      const charData: CharacterWithExpandInfo = {
        ...character,
        shelfToScopes: policies.USER_SCOPE,
        shelfToDeviceSeries: policies.DEVICE_SERIES_CODE,
        shelfByChatTopics: chatTopicPolicies[character.id] || [],
        shelfByVoices: voicePolicies[character.id] || [],
        canShelf:
          !!character.name &&
          !!character.type &&
          Array.isArray(character.tags) &&
          character.tags.length > 0 &&
          !!character.designer?.avatar &&
          !!character.designer?.name &&
          !!character.animator?.avatar &&
          !!character.animator?.name &&
          !!character.mediaAssets?.avatar &&
          !!character.bgColor &&
          !!character.intro &&
          !!character.mediaAssets?.portrait &&
          !!character.prompt,
      };
      // 过滤条件
      const isMatch =
        (searchShelfByChatTopics.length === 0 ||
          intersection(
            charData.shelfByChatTopics.map((item) => item.value),
            isArray(searchShelfByChatTopics)
              ? searchShelfByChatTopics
              : [searchShelfByChatTopics],
          ).length > 0) &&
        (searchShelfByVoices.length === 0 ||
          intersection(
            charData.shelfByVoices.map((item) => item.value),
            isArray(searchShelfByVoices)
              ? searchShelfByVoices
              : [searchShelfByVoices],
          ).length > 0) &&
        (searchShelfToDeviceSeries.length === 0 ||
          intersection(
            charData.shelfToDeviceSeries.map((item) => item.value),
            isArray(searchShelfToDeviceSeries)
              ? searchShelfToDeviceSeries
              : [searchShelfToDeviceSeries],
          ).length > 0) &&
        (searchShelfToScopes.length === 0 ||
          intersection(
            charData.shelfToScopes.map((item) => item.value),
            isArray(searchShelfToScopes)
              ? searchShelfToScopes
              : [searchShelfToScopes],
          ).length > 0);
      if (isMatch) {
        total++;
        // 只 push 分页范围内的
        if (filtered.length < limit && total > offset) {
          filtered.push(charData);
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

export const createCharacterAction = makeAction(
  async (dto: CreateCharacterDto) => {
    const created = await createCharacter(dto);
    revalidatePath(routes.apps.dce.character.index.path, "layout");
    return created;
  },
  {
    permission: {
      requiredPermissions: [permissions.dce.create],
    },
  },
);

export const updateCharacterAction = makeAction(
  async (id: string, dto: UpdateCharacterDto) => {
    const updated = await updateCharacter(id, dto);
    revalidatePath(routes.apps.dce.character.index.path, "layout");
    return updated;
  },
  {
    permission: {
      requiredPermissions: [permissions.dce.edit],
    },
  },
);

export const deleteCharacterAction = makeAction(
  async (id: string) => {
    await deleteCharacter(id);
    revalidatePath(routes.apps.dce.character.index.path, "layout");
  },
  {
    permission: {
      requiredPermissions: [permissions.dce.delete],
    },
  },
);

export const listAllSeries = makeAction(
  async () => {
    const res = await listDeviceSeries({ limit: 1000 });
    return res.result;
  },
  { permission: { requiredPermissions: [permissions.dce.view] } },
);

export const listTriggersAction = makeAction(
  async (target: string, query?: ListTriggersQuery) => {
    const res = await listTriggers({
      target,
      limit: 1000,
      count: false,
      type: ["CHARACTER", "CHARACTER_AD", "CHARACTER_SKIN"],
      ...query,
    });
    return res.result;
  },
  { permission: { requiredPermissions: [permissions.dce.view] } },
);

export const deleteTriggerAction = makeAction(
  async (id: string) => {
    await deleteTrigger(id);
    revalidatePath(routes.apps.dce.character.triggerInfo.path, "layout");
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
    revalidatePath(routes.apps.dce.character.triggerInfo.path, "layout");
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
    revalidatePath(routes.apps.dce.character.triggerInfo.path, "layout");
    return created;
  },
  {
    permission: {
      requiredPermissions: [permissions.dce.create],
    },
    customErrorCodes: triggerErrCodes,
  },
);

export const listFigurinesAction = makeAction(
  async (query?: ListFigurinesQuery) => {
    const res = await listFigurines({
      limit: 1000,
      count: false,
      ...query,
    });

    return res.result;
  },
  { permission: { requiredPermissions: [permissions.dce.view] } },
);

export const updateFigurineAction = makeAction(
  async (id: string, dto: UpdateFigurineDto) => {
    const updated = await updateFigurine(id, dto);
    revalidatePath(routes.apps.dce.character.figurineInfo.path, "layout");
    return updated;
  },
  {
    permission: {
      requiredPermissions: [permissions.dce.edit],
    },
  },
);

export const createFigurineAction = makeAction(
  async (dto: CreateFigurineDto) => {
    const created = await createFigurine(dto);
    revalidatePath(routes.apps.dce.character.figurineInfo.path, "layout");
    return created;
  },
  {
    permission: {
      requiredPermissions: [permissions.dce.create],
    },
  },
);

export const deleteFigurineAction = makeAction(
  async (id: string) => {
    await deleteFigurine(id);
    revalidatePath(routes.apps.dce.character.figurineInfo.path, "layout");
  },
  {
    permission: {
      requiredPermissions: [permissions.dce.delete],
    },
  },
);

/**
 * ------------------------------------------------------------------------
 * 角色上架相关操作（Character Listing Related Actions）
 * ------------------------------------------------------------------------
 * 以下导出的 action 主要用于角色的上架、下架、编辑等相关操作。
 * 请在此注释下方添加所有与角色上架相关的业务逻辑。
 */

/**
 * 获取全部的 Scope 列表
 * @returns Promise 返回 Scope 列表
 */
export const fetchAllScopesAction = makeAction(
  async (keywords?: string) => {
    const scopes = await listScopes({
      limit: 1000,
      count: false,
      name_like: keywords || undefined,
    });
    return scopes.result;
  },
  {
    permission: {
      requiredPermissions: [permissions.dce.view],
    },
  },
);

/**
 * 获取全部的设备系列表
 * @returns Promise 返回设备系列表
 */
export const fetchAllDeviceSeriesAction = makeAction(
  async () => {
    const res = await listDeviceSeries({
      limit: 1000,
      count: false,
    });
    return res.result;
  },
  {
    permission: {
      requiredPermissions: [permissions.dce.view],
    },
  },
);

/**
 * 获取全部的语音列表
 * @returns Promise 返回语音列表
 */
export const fetchAllVoicesAction = makeAction(
  async () => {
    const res = await listVoices({
      limit: 1000,
      count: false,
    });
    return res.result;
  },
  { permission: { requiredPermissions: [permissions.dce.view] } },
);

/**
 * 获取全部的聊天主题列表
 * @returns Promise 返回聊天主题列表
 */
export const fetchAllChatTopicsAction = makeAction(
  async () => {
    const res = await listChatTopics({
      limit: 1000,
      count: false,
    });
    return res.result;
  },
  { permission: { requiredPermissions: [permissions.dce.view] } },
);

/**
 * 获取某个角色在所有 Scope 下的访问策略
 * @returns Promise 返回访问策略列表
 */
export const fetchAllAccessPolicyByCharacterAction = makeAction(
  async (characterId: string) => {
    const policies = await listAccessPolicies({
      limit: 1000,
      count: false,
      resourceType: "CHARACTER",
      resource: characterId,
      scopes: ["USER_SCOPE"],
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
 * 创建访问策略
 * @param dto - 创建访问策略所需的参数
 * @returns Promise 返回创建的访问策略
 */
export const createAccessPolicyAction = makeAction(
  async (dto: CreateAccessPolicyDto) => {
    const created = await createAccessPolicy(dto);
    revalidatePath(routes.apps.dce.character.configInfo.path, "layout");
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
    revalidatePath(routes.apps.dce.character.configInfo.path, "layout");
    return { success: true };
  },
  {
    permission: {
      requiredPermissions: [permissions.dce.edit],
    },
  },
);

/**
 * 创建角色的访问策略
 * @param characterId - 角色 ID
 * @param scope - Scope Key
 * @param displayOrder - 显示顺序
 * @returns Promise 返回创建的访问策略
 */
export const createCharacterAccessPolicyForScopeAction = makeAction(
  async (characterId: string, scope: string, displayOrder: number) => {
    const created = await createAccessPolicy({
      resourceType: "CHARACTER",
      resource: characterId,
      scopeLevel: "USER_SCOPE",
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
 * 删除角色的访问策略
 * @param id - 访问策略 ID
 * @returns Promise 返回删除操作结果
 */
export const deleteCharacterAccessPolicyAction = makeAction(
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
 * 角色切换模型
 * @param id
 * @returns Promise 结果
 */
export const characterSwitchModelAction = makeAction(
  async (id: string) => {
    await characterSwitchTunedLlm(id);
    revalidatePath(routes.apps.dce.character.index.path);
    return { success: true };
  },
  {
    permission: {
      requiredPermissions: [permissions.dce.switch],
    },
  },
);

/**
 * 获取角色完整数据（用于调试信息）
 * @param id - 角色 ID
 * @returns Promise 返回角色的原始数据库数据
 */
export const getCharacterDebugInfoAction = makeAction(
  async (id: string) => {
    return await getCharacterRaw(id);
  },
  {
    permission: {
      requiredPermissions: [permissions.dce.view],
    },
  },
);

/**
 * 角色切换声音
 * @param id
 * @returns Promise 结果
 */
export const characterSwitchVoiceAction = makeAction(
  async (id: string) => {
    await characterSwitchVoice(id);
    revalidatePath(routes.apps.dce.character.index.path);
    return { success: true };
  },
  {
    permission: {
      requiredPermissions: [permissions.dce.switch],
    },
  },
);
