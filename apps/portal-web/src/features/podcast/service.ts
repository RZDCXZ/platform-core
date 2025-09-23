"use server";

import { pal } from "src/lib/sdk";

import { listAccessPolicies } from "@/features/access-policy";
import type { AccessPolicyListResult } from "@/features/access-policy";
import { listCharacters } from "@/features/character";
import { IResponsePaginated } from "@/types/actions";

import { toPodcast } from "./dto";

import type {
  CreatePodcastDto,
  listPodcastQuery,
  Podcast,
  PodcastWithAccessPolicy,
  UpdatePodcastDto,
} from "./type";

export async function listPodcast(
  query: listPodcastQuery = {},
): Promise<IResponsePaginated<Podcast>> {
  const { limit = 20, offset = 0, sort, ...filter } = query;
  const res = await pal.listPodcasts({
    query: {
      _limit: limit,
      _offset: offset,
      _sort: sort,
      ...filter,
    },
  });
  const _total = res.response.headers.get("x-total-count");
  return {
    result: res.data.map(toPodcast),
    total: _total !== null ? Number(_total) : 0,
  };
}

export async function createPodcast(
  podcast: CreatePodcastDto,
): Promise<Podcast> {
  const res = await pal.createPodcast({
    body: podcast,
  });
  return toPodcast(res.data);
}

export async function updatePodcast(
  podcast: UpdatePodcastDto,
  podcastId: string,
): Promise<Podcast> {
  const res = await pal.updatePodcast({
    body: podcast,
    path: {
      podcastId,
    },
  });
  return toPodcast(res.data);
}

export async function deletePodcast(podcastId: string): Promise<void> {
  const res = await pal.deletePodcast({
    path: {
      podcastId,
    },
  });
  return res.data;
}

export async function listPodcastsWithAccessPolicy(
  query: listPodcastQuery = {},
): Promise<IResponsePaginated<PodcastWithAccessPolicy>> {
  const { status, limit = 20, offset = 0, ...restQuery } = query;

  if (status) {
    // 有 status 参数：全量查询后筛选

    // 1. 并行获取所有播客和访问策略
    const [allPodcastsRes, policiesRes] = await Promise.all([
      listPodcast({ ...restQuery, limit: 1000, offset: 0 }), // 获取所有播客
      listAccessPolicies({
        resourceType: "PODCAST",
        scopes: ["CHARACTER:"],
        limit: 1000,
      }),
    ]);

    // 2. 创建访问策略映射
    const policyMap = new Map<string, AccessPolicyListResult[]>();
    policiesRes.result?.forEach((policy: AccessPolicyListResult) => {
      if (!policyMap.has(policy.resource)) {
        policyMap.set(policy.resource, []);
      }
      policyMap.get(policy.resource)!.push(policy);
    });

    // 3. 根据 status 筛选播客
    const filteredPodcasts = allPodcastsRes.result.filter((podcast) => {
      const hasPolicies = policyMap.has(podcast.id);
      return status === "put" ? hasPolicies : !hasPolicies;
    });

    // 4. 分页
    const paginatedPodcasts = filteredPodcasts.slice(offset, offset + limit);

    // 5. 仅查询分页后需要的角色信息
    const relevantPolicies: AccessPolicyListResult[] = [];
    paginatedPodcasts.forEach((podcast) => {
      const policies = policyMap.get(podcast.id) || [];
      relevantPolicies.push(...policies);
    });

    const characterIds = Array.from(
      new Set(relevantPolicies.map((policy) => policy.scope)),
    );

    const charactersRes =
      characterIds.length > 0
        ? await listCharacters({
            id: characterIds,
            limit: characterIds.length,
          })
        : { result: [] };

    // 6. 创建角色 ID 到角色信息的映射
    const characterMap = new Map();
    charactersRes.result.forEach((character) => {
      characterMap.set(character.id, character);
    });

    // 7. 组装最终数据
    const podcastsWithPolicy: PodcastWithAccessPolicy[] = paginatedPodcasts.map(
      (podcast) => {
        const accessPolicies = (policyMap.get(podcast.id) || []).map(
          (policy) => ({
            ...policy,
            character: characterMap.get(policy.scope),
          }),
        );

        return {
          ...podcast,
          accessPolicies,
        };
      },
    );

    return {
      result: podcastsWithPolicy,
      total: filteredPodcasts.length, // 筛选后的总数
    };
  } else {
    // 无 status 参数：保持现有逻辑（性能更好）

    // 并行获取播客列表和访问策略
    const [podcastsRes, policiesRes] = await Promise.all([
      listPodcast(query),
      listAccessPolicies({
        resourceType: "PODCAST",
        scopes: ["CHARACTER:"],
        limit: 1000,
      }),
    ]);

    // 过滤出匹配当前页播客的访问策略
    const podcastIds = podcastsRes.result.map((podcast) => podcast.id);
    const relevantPolicies =
      policiesRes.result?.filter((policy: AccessPolicyListResult) =>
        podcastIds.includes(policy.resource),
      ) || [];

    // 收集所有需要查询的角色 ID
    const characterIds = Array.from(
      new Set(relevantPolicies.map((policy) => policy.scope)),
    );

    // 查询角色信息
    const charactersRes =
      characterIds.length > 0
        ? await listCharacters({
            id: characterIds,
            limit: characterIds.length,
          })
        : { result: [] };

    // 创建角色 ID 到角色信息的映射
    const characterMap = new Map();
    charactersRes.result.forEach((character) => {
      characterMap.set(character.id, character);
    });

    // 将访问策略映射到对应的播客，并添加角色信息
    const podcastsWithPolicy: PodcastWithAccessPolicy[] =
      podcastsRes.result.map((podcast) => {
        const accessPolicies = relevantPolicies
          .filter(
            (policy: AccessPolicyListResult) => policy.resource === podcast.id,
          )
          .map((policy) => ({
            ...policy,
            character: characterMap.get(policy.scope),
          }));

        return {
          ...podcast,
          accessPolicies,
        };
      });

    return {
      result: podcastsWithPolicy,
      total: podcastsRes.total,
    };
  }
}

export async function podcastSwitchTtsModel(
  podcastId: string,
): Promise<void> {
  const res = await pal.podcastSwitchTunedLlm({
    path: {
      podcastId,
    },
  });
  return res.data;
}
