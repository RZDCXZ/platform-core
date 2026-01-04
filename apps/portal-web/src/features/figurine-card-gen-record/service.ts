"use server";

import { pal } from "src/lib/sdk";

import type { IResponsePaginated } from "@/types/actions";

import { toFigurineCardGenRecord } from "./dto";

import type {
  CreateFigurineCardGenRecordDto,
  FigurineCardGenRecord,
  ListFigurineCardGenRecordQuery,
} from "./types";

export async function listFigurineCardGenRecords(
  query: ListFigurineCardGenRecordQuery = {},
): Promise<IResponsePaginated<FigurineCardGenRecord>> {
  const { limit, offset = 0, sort, count, ...filter } = query;
  const res = await pal.listFigurineCardGenRecord({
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
    result: res.data.map(toFigurineCardGenRecord),
    total: _total !== null ? Number(_total) : 0,
  };
}

export async function createFigurineCardGenRecord(
  data: CreateFigurineCardGenRecordDto,
): Promise<FigurineCardGenRecord> {
  const res = await pal.createFigurineCardGenRecord({
    body: data,
  });
  return toFigurineCardGenRecord(res.data);
}
