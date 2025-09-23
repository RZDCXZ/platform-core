"use server";

import { revalidatePath } from "next/cache";

import {
  createAccessPolicy,
  deleteAccessPolicy,
  listAccessPolicies,
} from "@/features/access-policy";
import {
  listCharacters,
  listTunedLlm,
  type ListTunedLlmQuery,
} from "@/features/character";
import type {
  CreatePodcastDto,
  listPodcastQuery,
  UpdatePodcastDto,
} from "@/features/podcast";
import {
  createPodcast,
  deletePodcast,
  listPodcast,
  listPodcastsWithAccessPolicy,
  podcastSwitchTtsModel,
  updatePodcast,
} from "@/features/podcast";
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

export const listAllPodcasts = makeAction(
  async (query: listPodcastQuery) => {
    const res = await listPodcast(query);
    return res;
  },
  { permission: { requiredPermissions: [permissions.dce.view] } },
);

export const listPodcastsWithAccessPolicies = makeAction(
  async (query: listPodcastQuery) => {
    const res = await listPodcastsWithAccessPolicy(query);
    return res;
  },
  { permission: { requiredPermissions: [permissions.dce.view] } },
);

export const createPodcastAction = makeAction(
  async (dto: CreatePodcastDto) => {
    const created = await createPodcast(dto);
    revalidatePath(routes.apps.dce.podcast.index.path, "layout");
    return created;
  },
  {
    permission: {
      requiredPermissions: [permissions.dce.create],
    },
  },
);

export const updatePodcastAction = makeAction(
  async (id: string, dto: UpdatePodcastDto) => {
    const updated = await updatePodcast(dto, id);
    revalidatePath(routes.apps.dce.podcast.index.path, "layout");
    return updated;
  },
  {
    permission: {
      requiredPermissions: [permissions.dce.edit],
    },
  },
);

export const deletePodcastAction = makeAction(
  async (id: string) => {
    await deletePodcast(id);
    revalidatePath(routes.apps.dce.podcast.index.path, "layout");
  },
  {
    permission: {
      requiredPermissions: [permissions.dce.delete],
    },
  },
);

/**
 * 获取全部的角色列表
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
 * 获取某个播客在所有角色下的访问策略
 * @returns Promise 返回访问策略列表
 */
export const fetchAllAccessPolicyByPodcastAction = makeAction(
  async (podcastId: string) => {
    const policies = await listAccessPolicies({
      limit: 1000,
      count: false,
      resourceType: "PODCAST",
      resource: podcastId,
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
 * 创建播客的访问策略
 * @param podcastId - 播客 ID
 * @param scope - 角色 ID
 * @param displayOrder - 显示顺序
 * @returns Promise 返回创建的访问策略
 */
export const createPodcastAccessPolicyForCharacterAction = makeAction(
  async (podcastId: string, scope: string, displayOrder: number) => {
    const created = await createAccessPolicy({
      resourceType: "PODCAST",
      resource: podcastId,
      scopeLevel: "CHARACTER",
      scope,
      displayOrder,
    });
    revalidatePath(routes.apps.dce.podcast.index.path, "layout");
    return created;
  },
  {
    permission: {
      requiredPermissions: [permissions.dce.edit],
    },
  },
);

/**
 * 删除播客的访问策略
 * @param policyId - 访问策略 ID
 * @returns Promise 返回删除结果
 */
export const deletePodcastAccessPolicyAction = makeAction(
  async (policyId: string) => {
    const deleted = await deleteAccessPolicy(policyId);
    revalidatePath(routes.apps.dce.podcast.index.path, "layout");
    return deleted;
  },
  {
    permission: {
      requiredPermissions: [permissions.dce.edit],
    },
  },
);

/**
 * 播客切换模型
 * @param id
 * @returns Promise 返回删除操作结果
 */
export const podcastSwitchTtsModelAction = makeAction(
  async (id: string) => {
    await podcastSwitchTtsModel(id);
    revalidatePath(routes.apps.dce.podcast.index.path);
    return { success: true };
  },
  {
    permission: {
      requiredPermissions: [permissions.dce.switch],
    },
  },
);
