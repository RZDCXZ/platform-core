"use server";

import { pal } from "@/lib/sdk";
import type { IResponsePaginated } from "@/types/actions";

import { toGiftCard } from "./dto";

import type {
  CreateGiftCardDto,
  GiftCard,
  ListGiftCardsQuery,
  UpdateGiftCardDto,
} from "./type";

export async function listGiftCards(
  query: ListGiftCardsQuery = {},
): Promise<IResponsePaginated<GiftCard>> {
  const { limit = 10, offset = 0, sort, count, ...filter } = query;
  const res = await pal.listGiftCards({
    query: {
      _limit: limit,
      _offset: offset,
      _sort: sort,
      _count: count,
      ...filter,
    },
  });

  const result = res.data.map(toGiftCard);
  const total = Number(res.response.headers.get("x-total-count") ?? 0);
  return {
    result,
    total,
  };
}

export async function getGiftCard(searchCriteria: string): Promise<GiftCard> {
  const res = await pal.getGiftCard({ path: { searchCriteria } });
  return toGiftCard(res.data);
}

export async function suggestGiftCardTags(): Promise<string[]> {
  const res = await pal.suggestGiftCardTags({
    query: {
      _limit: 1000,
      _count: false,
    },
  });
  return res.data;
}

export async function createGiftCard(
  data: CreateGiftCardDto,
): Promise<GiftCard> {
  const res = await pal.createGiftCard({ body: data });
  return toGiftCard(res.data);
}

export async function deleteGiftCard(id: string): Promise<void> {
  await pal.deleteGiftCard({
    path: {
      searchCriteria: id,
    },
  });
}

export async function updateGiftCard(
  searchCriteria: string,
  dto: UpdateGiftCardDto,
): Promise<GiftCard> {
  const res = await pal.updateGiftCard({
    path: { searchCriteria },
    body: dto,
  });
  return toGiftCard(res.data);
}
