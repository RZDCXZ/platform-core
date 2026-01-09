"use server";

import { pal } from "@/lib/sdk";
import type { IResponsePaginated } from "@/types/actions";

import { toTTSModel } from "./dto";

import type {
  CreateTtsModelDto,
  ListTTSModelsQuery,
  TtsModel,
  UpdateTtsModelDto,
} from "./types";

export async function listTTSModels(
  query: ListTTSModelsQuery = {},
): Promise<IResponsePaginated<TtsModel>> {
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

export async function createTtsModel(dto: CreateTtsModelDto): Promise<TtsModel> {
  const res = await pal.createTtsModel({
    body: dto,
  });
  return toTTSModel(res.data);
}

export async function updateTtsModel(
  id: string,
  dto: UpdateTtsModelDto,
): Promise<TtsModel> {
  const res = await pal.updateTtsModel({
    path: { ttsModelId: id },
    body: dto,
  });
  return toTTSModel(res.data);
}

export async function deleteTtsModel(id: string): Promise<void> {
  await pal.deleteTtsModel({
    path: {
      ttsModelId: id,
    },
  });
}

export async function safeDeleteTtsModel(id: string): Promise<void> {
  await pal.safeDeleteTtsModel({
    path: {
      ttsModelId: id,
    },
  });
}

export async function getTtsModel(id: string): Promise<TtsModel> {
  const res = await pal.getTtsModel({
    path: {
      ttsModelId: id,
    },
  });
  return toTTSModel(res.data);
}
