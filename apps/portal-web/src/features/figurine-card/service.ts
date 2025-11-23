"use server";

import { pal } from "src/lib/sdk";

import { type IResponsePaginated } from "@/types/actions";

import { toFigurineCard } from "./dto";
import {
  CreateFigurineCardDto,
  GetFigurineCardData,
  ListFigurinesCardQuery,
  RedeemFigurineCardData,
  type FigurineCard,
} from "./types";

export async function listFigurinesCard(
  query: ListFigurinesCardQuery = {},
): Promise<IResponsePaginated<FigurineCard>> {
  const { limit, offset, sort, count, ...filter } = query;
  const res = await pal.listFigurineCard({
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
    result: res.data.map(toFigurineCard),
    total: _total !== null ? Number(_total) : 0,
  };
}

export async function getFigurineCard(
  data: GetFigurineCardData,
): Promise<FigurineCard> {
  const res = await pal.getFigurineCard(data);
  return toFigurineCard(res.data);
}

export async function redeemFigurineCard(
  data: RedeemFigurineCardData,
): Promise<FigurineCard> {
  const res = await pal.redeemFigurineCard(data);
  return toFigurineCard(res.data);
}

export async function createFigurineCard(
  data: CreateFigurineCardDto,
): Promise<FigurineCard> {
  const res = await pal.createFigurineCard({
    body: data,
  });
  return toFigurineCard(res.data);
}

export async function deleteFigurineCard(id: string): Promise<void> {
  await pal.deleteFigurineCard({
    path: {
      searchCriteria: id,
    },
  });
}
