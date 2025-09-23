"use server";

import { revalidatePath } from "next/cache";

import {
  createAccessPolicy,
  deleteAccessPolicy,
  listAccessPolicies,
} from "@/features/access-policy";
import { listCharacters } from "@/features/character";
import type {
  CreateVoiceDto,
  ListVoiceQuery,
  UpdateVoiceDto,
} from "@/features/voice";
import { listVoices } from "@/features/voice";
import {
  createVoice,
  deleteVoice,
  listTTSModels,
  updateVoice,
  voiceSwitchTtsModel,
} from "@/features/voice/service";
import { makeAction } from "@/lib/action";
import { permissions, routes } from "@/lib/route";

export const listAllVoices = makeAction(
  async (query: ListVoiceQuery) => {
    const res = await listVoices(query);
    return res;
  },
  { permission: { requiredPermissions: [permissions.dce.view] } },
);

export const deleteVoiceById = makeAction(
  async (id: string) => {
    await deleteVoice(id);
    revalidatePath(routes.apps.dce.voice.index.path);
    return true;
  },
  {
    permission: {
      requiredPermissions: [permissions.dce.delete],
    },
  },
);

export const createVoiceAction = makeAction(
  async (dto: CreateVoiceDto) => {
    const created = await createVoice(dto);
    revalidatePath(routes.apps.dce.voice.index.path);
    return created;
  },
  {
    permission: {
      requiredPermissions: [permissions.dce.create],
    },
  },
);

export const updateVoiceAction = makeAction(
  async (id: string, dto: UpdateVoiceDto) => {
    const updated = await updateVoice(id, dto);
    revalidatePath(routes.apps.dce.voice.index.path);
    return updated;
  },
  {
    permission: {
      requiredPermissions: [permissions.dce.edit],
    },
  },
);

export const deleteVoicesAction = makeAction(
  async (id: string) => {
    await deleteVoice(id);
    revalidatePath(routes.apps.dce.voice.index.path, "layout");
  },
  {
    permission: {
      requiredPermissions: [permissions.dce.delete],
    },
  },
);

export const listAllTTSModels = makeAction(
  async () => {
    const res = await listTTSModels({ limit: 1000 });
    return res.result;
  },
  { permission: { requiredPermissions: [permissions.dce.view] } },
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
 * 获取某个声音在所有 角色 下的访问策略
 * @returns Promise 返回访问策略列表
 */
export const fetchAllAccessPolicyByVoiceAction = makeAction(
  async (voiceId: string) => {
    const policies = await listAccessPolicies({
      limit: 1000,
      count: false,
      resourceType: "VOICE",
      resource: voiceId,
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
 * 创建声音的访问策略
 * @param voiceId - 声音 ID
 * @param scope - 角色 ID
 * @param displayOrder - 显示顺序
 * @returns Promise 返回创建的访问策略
 */
export const createVoiceAccessPolicyForCharacterAction = makeAction(
  async (voiceId: string, scope: string, displayOrder: number) => {
    const created = await createAccessPolicy({
      resourceType: "VOICE",
      resource: voiceId,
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
 * 删除声音的访问策略
 * @param id - 访问策略 ID
 * @returns Promise 返回删除操作结果
 */
export const deleteVoiceAccessPolicyAction = makeAction(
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
 * 声音切换 TTS 模型
 * @param id
 * @returns Promise 结果
 */
export const voiceSwitchTtsModelAction = makeAction(
  async (id: string) => {
    await voiceSwitchTtsModel(id);
    revalidatePath(routes.apps.dce.voice.index.path);
    return { success: true };
  },
  {
    permission: {
      requiredPermissions: [permissions.dce.switch],
    },
  },
);
