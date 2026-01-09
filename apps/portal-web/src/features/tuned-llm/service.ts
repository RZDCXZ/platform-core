"use server";

import { pal } from "@/lib/sdk";
import { IResponsePaginated } from "@/types/actions";

import { toTunedLLM } from "./dto";
import {
  CreateTunedLLMDto,
  ListTunedLlmQuery,
  TunedLLM,
  UpdateTunedLLMDto,
} from "./types";

export async function listTunedLlm(
  query: ListTunedLlmQuery = {},
): Promise<IResponsePaginated<TunedLLM>> {
  const { limit, offset, sort, ...filter } = query;
  const res = await pal.listTunedLlm({
    query: {
      _limit: limit,
      _offset: offset,
      _sort: sort,
      ...filter,
    },
  });
  const _total = res.response.headers.get("x-total-count");
  return {
    result: res.data.map(toTunedLLM),
    total: _total !== null ? Number(_total) : 0,
  };
}

export async function createTunedLlm(
  dto: CreateTunedLLMDto,
): Promise<TunedLLM> {
  const res = await pal.createTunedLlm({
    body: dto,
  });
  return toTunedLLM(res.data);
}

export async function updateTunedLlm(
  tunedLLMId: string,
  dto: UpdateTunedLLMDto,
): Promise<TunedLLM> {
  const res = await pal.updateTunedLlm({
    path: { tunedLLMId },
    body: dto,
  });
  return toTunedLLM(res.data);
}

export async function deleteTunedLlm(id: string): Promise<void> {
  const res = await pal.deleteTunedLlm({
    path: {
      tunedLLMId: id,
    },
  });
  return res.data;
}

export async function safeDeleteTunedLlm(id: string): Promise<void> {
  await pal.safeDeleteTunedLlm({
    path: {
      tunedLLMId: id,
    },
  });
}
