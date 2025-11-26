"use server";

import { pal } from "@/lib/sdk";
import type { IResponsePaginated } from "@/types/actions";

import { toGiftCard } from "./dto";

import type {
  ListGiftCardsQuery,
  GiftCard,
} from "./type";

export async function listGiftCards(
  query: ListGiftCardsQuery = {},
): Promise<IResponsePaginated<GiftCard>> {
  const { _limit = 10, _offset = 0, _sort, ...filter } = query;
  const res = await pal.listGiftCards({
    query: {
      _limit,
      _offset,
      _sort,
      ...filter,
    },
  });
  const _total = res.response.headers.get("x-total-count");
  return {
    result: res.data.map(toGiftCard),
    total: _total !== null ? Number(_total) : 0,
  };
}
