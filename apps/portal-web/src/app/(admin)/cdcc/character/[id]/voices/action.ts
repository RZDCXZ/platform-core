"use server";

import { revalidatePath } from "next/cache";

import dayjs from "@/dayjs-config";
import type { AccessPolicy } from "@/features/access-policy";
import {
  createAccessPolicy,
  deleteAccessPolicy,
  listAccessPolicies,
  updateAccessPolicy,
} from "@/features/access-policy";
import {
  getCharacter,
  ResourceTypeEnum,
  ScopeLevelEnum,
} from "@/features/character";
import {
  listVoices,
  type VoiceWithAccessPolicy,
  type ListVoiceWithAccessPolicyQuery,
  listTTSModels,
  type ListTTSModelsQuery,
} from "@/features/voice";
import { makeAction } from "@/lib/action";
import { permissions, routes } from "@/lib/route";
//获取声音
export const listAllVoiceWithPolicy = makeAction(
  async (query: ListVoiceWithAccessPolicyQuery) => {
    const { scope, status, limit = 20, offset = 0, ...rest } = query;

    // 获取所有声音和访问策略
    const [voiceRes, policiesRes] = await Promise.all([
      listVoices({
        ...rest,
        limit: 1000,
        offset: 0,
      }),
      listAccessPolicies({
        scopes: scope?.map((v) => `${ScopeLevelEnum.CHARACTER}:${v}`),
        resourceType: ResourceTypeEnum.VOICE,
        limit: 1000,
      }),
    ]);

    const policyMap = new Map<string, AccessPolicy>(
      (policiesRes.result as AccessPolicy[]).map((policy) => [
        policy.resource,
        policy,
      ]),
    );
    // 如果没有筛选状态，直接返回所有数据
    if (!status) {
      const result = voiceRes.result.map((char) => ({
        ...char,
        accessPolicy: policyMap.get(char.id),
      }));
      const paginatedResult = result.slice(offset, offset + limit);
      return {
        result: paginatedResult,
        total: result.length,
      };
    }
    // 根据状态筛选
    const filteredVoices = voiceRes.result
      .filter((char) =>
        status === "put" ? policyMap.has(char.id) : !policyMap.has(char.id),
      )
      .map((char) => ({
        ...char,
        accessPolicy: policyMap.get(char.id),
      }));

    // 处理分页逻辑
    const paginatedResult = filteredVoices.slice(offset, offset + limit);

    return {
      result: paginatedResult,
      total: filteredVoices.length,
    };
  },
  {
    permission: {
      requiredPermissions: [permissions.cdcc.view],
    },
  },
);
export const setAccessPolicyInVoices = makeAction(
  async (
    voice: VoiceWithAccessPolicy,
    characterId: string,
    displayOrder?: number,
  ) => {
    if (voice.accessPolicy) {
      await deleteAccessPolicy(voice.accessPolicy.id);
    } else {
      await createAccessPolicy({
        scopeLevel: ScopeLevelEnum.CHARACTER,
        resourceType: ResourceTypeEnum.VOICE,
        scope: characterId,
        resource: voice.id,
        displayOrder: displayOrder ?? dayjs().unix(), // 使用外部传入的 displayOrder 或当前时间
      });
    }
    revalidatePath(routes.apps.cdcc.voices.path(characterId));
  },
);
export const setAllAccessPoliciesInVoices = makeAction(
  async (
    {
      voices: input,
      characterId,
    }: {
      voices: VoiceWithAccessPolicy[];
      characterId: string;
    },
    operation: "put" | "remove",
  ) => {
    if (operation === "put") {
      const voices = input.filter((voice) => !voice.accessPolicy);
      const baseTime = dayjs().unix();
      await Promise.all(
        voices.map(async (voice, index) =>
          createAccessPolicy({
            scopeLevel: ScopeLevelEnum.CHARACTER,
            resourceType: ResourceTypeEnum.VOICE,
            scope: characterId,
            resource: voice.id,
            displayOrder: baseTime - index / 1000,
          }),
        ),
      );
    } else {
      const voices = input.filter((voice) => voice.accessPolicy);
      await Promise.all(
        voices.map(
          async (voice) =>
            voice.accessPolicy && deleteAccessPolicy(voice.accessPolicy.id),
        ),
      );
    }
    revalidatePath(routes.apps.cdcc.voices.path(characterId));
  },
);
// 获取角色名称
export const getCharacterName = makeAction(async (id: string) => {
  const character = await getCharacter(id);
  return character.name;
});

// 获取所有声音模型
export const listAllTTSModels = makeAction(
  async (query: ListTTSModelsQuery) => {
    const res = await listTTSModels({
      limit: 1000,
      ...query,
    });
    return res.result;
  },
  {
    permission: {
      requiredPermissions: [permissions.cdcc.view],
    },
  },
);

export const setDisplayOrder = makeAction(
  async (ids: string[], characterId: string) => {
    const baseTime = dayjs().unix();
    await Promise.all(
      ids.map(async (id, index) =>
        updateAccessPolicy(id, { displayOrder: baseTime - index / 1000 }),
      ),
    );
    revalidatePath(routes.apps.cdcc.voices.path(characterId));
  },
);
export const listAccessPoliciesWithVoice = makeAction(
  async (scope: string[]) => {
    const { result: policies } = await listAccessPolicies({
      scopes: scope.map((v) => `${ScopeLevelEnum.CHARACTER}:${v}`),
      resourceType: ResourceTypeEnum.VOICE,
      limit: 1000,
      populate: true,
      sort: "-displayOrder",
    });

    return policies;
  },
);
