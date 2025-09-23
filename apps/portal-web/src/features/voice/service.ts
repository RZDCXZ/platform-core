"use server";

import { listAccessPolicies } from "@/features/access-policy";
import { listResourcesWithPolicy } from "@/features/common/policy";
import { pal } from "@/lib/sdk";
import type { IResponsePaginated } from "@/types/actions";

import { toTTSModel, toVoice } from "./dto";

import type {
  CreateVoiceDto,
  ListTTSModelsQuery,
  ListVoiceQuery,
  UpdateVoiceDto,
  Voice,
  ListVoiceWithAccessPolicyQuery,
  VoiceWithAccessPolicy,
} from "./types";

export async function listVoices(
  query: ListVoiceQuery = {},
): Promise<IResponsePaginated<Voice>> {
  const { limit, offset, sort, count = true, ...filter } = query;
  const res = await pal.listVoices({
    query: {
      _limit: limit,
      _offset: offset,
      _sort: sort,
      _count: count,
      ...filter,
    },
  });
  const _total = res.response.headers.get("x-total-count");
  return {
    result: res.data.map(toVoice),
    total: _total !== null ? Number(_total) : 0,
  };
}

export async function deleteVoice(id: string): Promise<void> {
  const res = await pal.deleteVoice({
    path: {
      voiceId: id,
    },
  });
  return res.data;
}

export async function createVoice(dto: CreateVoiceDto): Promise<Voice> {
  const res = await pal.createVoice({
    body: dto,
  });
  return toVoice(res.data);
}

export async function updateVoice(
  voiceId: string,
  dto: UpdateVoiceDto,
): Promise<Voice> {
  const res = await pal.updateVoice({
    path: { voiceId },
    body: dto,
  });
  return toVoice(res.data);
}

export async function listTTSModels(query: ListTTSModelsQuery = {}) {
  const { limit, offset, sort, ...filter } = query;
  const res = await pal.listTtsModels({
    query: {
      _limit: limit,
      _offset: offset,
      _sort: sort,
      ...filter,
    },
  });
  const _total = res.response.headers.get("x-total-count");
  return {
    result: res.data.map(toTTSModel),
    total: _total !== null ? Number(_total) : 0,
  };
}

export async function listVoicesWithAccessPolicy(
  query: ListVoiceWithAccessPolicyQuery,
): Promise<IResponsePaginated<VoiceWithAccessPolicy>> {
  const { scope, status, limit = 20, offset = 0, ...rest } = query;

  const result = await listResourcesWithPolicy({
    listResources: () => listVoices({ ...rest, limit: 1000, offset: 0 }),
    listPolicies: () =>
      listAccessPolicies({
        scopes: scope?.map((v) => `CHARACTER:${v}`),
        resourceType: "VOICE",
        limit: 1000,
      }),
    status,
    limit,
    offset,
    policyField: "accessPolicy",
  });

  return result as IResponsePaginated<VoiceWithAccessPolicy>;
}

export async function voiceSwitchTtsModel(id: string): Promise<void> {
  const res = await pal.voiceSwitchTtsModel({
    path: {
      voiceId: id,
    },
  });
  return res.data;
}
