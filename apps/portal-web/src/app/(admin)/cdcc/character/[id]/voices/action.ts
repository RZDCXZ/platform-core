"use server";

import { revalidatePath } from "next/cache";

import dayjs from "@/dayjs-config";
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
  listTTSModels,
  listVoicesWithAccessPolicy,
  type ListTTSModelsQuery,
  type ListVoiceWithAccessPolicyQuery,
  type VoiceWithAccessPolicy,
} from "@/features/voice";
import { makeAction } from "@/lib/action";
import { permissions, routes } from "@/lib/route";
//获取声音
export const listAllVoiceWithPolicy = makeAction(
  async (query: ListVoiceWithAccessPolicyQuery) => {
    return await listVoicesWithAccessPolicy(query);
  },
  {
    permission: {
      requiredPermissions: [permissions.cdcc.view],
    },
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

export const createAccessPolicyInVoice = makeAction(
  async (
    voice: VoiceWithAccessPolicy,
    characterId: string,
    displayOrder?: number,
  ) => {
    await createAccessPolicy({
      scopeLevel: ScopeLevelEnum.CHARACTER,
      resourceType: ResourceTypeEnum.VOICE,
      scope: characterId,
      resource: voice.id,
      displayOrder: displayOrder ?? dayjs().unix(), // 使用外部传入的 displayOrder 或当前时间
    });
    revalidatePath(routes.apps.cdcc.voices.path(characterId));
  },
);

export const deleteAccessPolicyInVoice = makeAction(
  async (voice: VoiceWithAccessPolicy, characterId: string) => {
    if (!voice.accessPolicy) {
      throw new Error("声音未上架,无法下架");
    }
    await deleteAccessPolicy(voice.accessPolicy.id);
    revalidatePath(routes.apps.cdcc.voices.path(characterId));
  },
);
