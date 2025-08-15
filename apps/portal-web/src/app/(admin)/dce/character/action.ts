"use server";

import { revalidatePath } from "next/cache";

import { triggerErrCodes } from "@/constants";
import {
  createAccessPolicy,
  deleteAccessPolicy,
  listAccessPolicies,
} from "@/features/access-policy";
import type {
  CreateCharacterDto,
  ListCharactersQuery,
  ListTagsQuery,
  ListTunedLlmQuery,
  ListVoiceQuery,
  UpdateCharacterDto,
} from "@/features/character";
import {
  createCharacter,
  deleteCharacter,
  listCharacters,
  listTags,
  listTunedLlm,
  updateCharacter,
} from "@/features/character";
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
import {
  createTrigger,
  deleteTrigger,
  listTriggers,
  type ListTriggersQuery,
  updateTrigger,
  type UpdateTriggerDto,
  type CreateTriggerDto,
} from "@/features/trigger";
import { listVoices } from "@/features/voice";
import { makeAction } from "@/lib/action";
import { permissions, routes } from "@/lib/route";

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

export const listAllVoices = makeAction(
  async (query: ListVoiceQuery) => {
    const res = await listVoices({
      limit: 1000,
      ...query,
    });
    return res.result;
  },
  { permission: { requiredPermissions: [permissions.dce.view] } },
);

export const listAllCharacters = makeAction(
  async (query: ListCharactersQuery) => {
    const res = await listCharacters(query);
    return res;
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
    return scopes;
  },
  {
    permission: {
      requiredPermissions: [permissions.dce.view],
    },
  },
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
