"use server";

import { pal } from "src/lib/sdk";

import { type IResponsePaginated } from "@/types/actions";

import { toFigurine } from "./dto";
import {
  type CreateFigurineDto,
  type ListFigurinesQuery,
  type Figurine,
  type UpdateFigurineDto,
} from "./types";

export async function listFigurines(
  query: ListFigurinesQuery = {},
): Promise<IResponsePaginated<Figurine>> {
  const { limit, offset, sort, count, ...filter } = query;
  const res = await pal.listFigurine({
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
    result: res.data.map(toFigurine),
    total: _total !== null ? Number(_total) : 0,
  };
}

export async function updateFigurine(
  figurineId: string,
  dto: UpdateFigurineDto,
) {
  const res = await pal.updateFigurine({
    path: { figurineId },
    body: dto,
  });
  return res.data;
}

export async function createFigurine(
  dto: CreateFigurineDto,
): Promise<Figurine> {
  const res = await pal.createFigurine({ body: dto });
  return toFigurine(res.data);
}

export async function deleteFigurine(figurineId: string): Promise<void> {
  const res = await pal.deleteFigurine({ path: { figurineId } });
  return res.data;
}

export async function getFigurine(figurineId: string): Promise<Figurine> {
  const res = await pal.getFigurine({ path: { figurineId } });
  return toFigurine(res.data);
}
