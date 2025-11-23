"use server";

import { pal } from "@/lib/sdk";
import { IResponsePaginated } from "@/types/actions";

import { toTunedLLM } from "./dto";
import { ListTunedLlmQuery, TunedLLM } from "./types";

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
