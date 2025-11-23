"use server";

import { intersection, isArray } from "lodash";
import { revalidatePath } from "next/cache";

import {
  createAccessPolicy,
  CreateAccessPolicyDto,
  deleteAccessPolicy,
  listAccessPolicies,
} from "@/features/access-policy";
import {
  listCharacters,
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
import { listTunedLlm, ListTunedLlmQuery } from "@/features/tuned-llm";
import { makeAction } from "@/lib/action";
import { permissions, routes } from "@/lib/route";

import { PodcastWithExpandInfo, ShelfItem, ListPodcastsExpandQuery } from "./types";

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
  async ({
    limit = 20,
    offset = 0,
    searchShelfToScopes = [],
    searchShelfToDeviceSeries = [],
    searchShelfToCharacters = [],
    ...rest
  }: ListPodcastsExpandQuery) => {
    // 并发请求
    const [
      allPodcasts,
      apWithPodcastResourceResp,
    ] = await Promise.all([
      listPodcast({ ...rest, limit: 1000 }),
      listAccessPolicies({
        scopes: ["USER_SCOPE:", "DEVICE_SERIES_CODE:", "CHARACTER:"],
        resourceType: "PODCAST",
        limit: 1000,
      }),
    ]);

    // 策略分组，避免每次 filter
    const podcastPolicies = apWithPodcastResourceResp.result.reduce<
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
          // 其它 level
          break;
      }
      return acc;
    }, {});

    // 过滤 + 分页，一次循环解决
    const filtered: PodcastWithExpandInfo[] = [];
    let total = 0;

    for (const podcast of allPodcasts.result) {
      const policies = podcastPolicies[podcast.id] || {
        USER_SCOPE: [],
        DEVICE_SERIES_CODE: [],
        CHARACTER: [],
      };
      const cover = podcast.mediaAssets?.cover;
      const hasMediaAssets =
        !!cover && !!(cover.gif || cover.image || cover.mp4 || cover.riv);
      const canShelf = !!podcast.title && hasMediaAssets;

      const podcastData: PodcastWithExpandInfo = {
        ...podcast,
        shelfToScopes: policies.USER_SCOPE,
        shelfToDeviceSeries: policies.DEVICE_SERIES_CODE,
        shelfToCharacters: policies.CHARACTER,
        canShelf,
      };

      // 过滤条件
      const isMatch =
        (searchShelfToScopes.length === 0 ||
          intersection(
            podcastData.shelfToScopes.map((item) => item.value),
            isArray(searchShelfToScopes)
              ? searchShelfToScopes
              : [searchShelfToScopes],
          ).length > 0) &&
        (searchShelfToDeviceSeries.length === 0 ||
          intersection(
            podcastData.shelfToDeviceSeries.map((item) => item.value),
            isArray(searchShelfToDeviceSeries)
              ? searchShelfToDeviceSeries
              : [searchShelfToDeviceSeries],
          ).length > 0) &&
        (searchShelfToCharacters.length === 0 ||
          intersection(
            podcastData.shelfToCharacters.map((item) => item.value),
            isArray(searchShelfToCharacters)
              ? searchShelfToCharacters
              : [searchShelfToCharacters],
          ).length > 0);

      if (isMatch) {
        total++;
        // 只 push 分页范围内的
        if (filtered.length < limit && total > offset) {
          filtered.push(podcastData);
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

/**
 * 创建访问策略
 * @param dto - 创建访问策略所需的参数
 * @returns Promise 返回创建的访问策略
 */
export const createAccessPolicyAction = makeAction(
  async (dto: CreateAccessPolicyDto) => {
    const created = await createAccessPolicy(dto);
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
 * 删除访问策略
 * @param id - 访问策略 ID
 * @returns Promise 返回删除操作结果
 */
export const deleteAccessPolicyAction = makeAction(
  async (id: string) => {
    await deleteAccessPolicy(id);
    revalidatePath(routes.apps.dce.podcast.index.path, "layout");
    return { success: true };
  },
  {
    permission: {
      requiredPermissions: [permissions.dce.edit],
    },
  },
);
