"use server";

import { pal } from "@/lib/sdk";
import type { IResponsePaginated } from "@/types/actions";

import { toDgcGenRecord } from "./dto";

import type {
  CreateDgcGenRecordDto,
  DgcGenRecord,
  ListDgcGenRecordsQuery,
} from "./type";

export async function listDgcGenRecords(
  query: ListDgcGenRecordsQuery = {},
): Promise<IResponsePaginated<DgcGenRecord>> {
  const { limit = 10, offset = 0, sort, ...filter } = query;
  const res = await pal.listDgcGenRecords({
    query: {
      _limit: limit,
      _offset: offset,
      _sort: sort,
      ...filter,
    },
  });
  const _total = res.response.headers.get("x-total-count");
  return {
    result: res.data.map(toDgcGenRecord),
    total: _total !== null ? Number(_total) : 0,
  };
}

export async function createDgcGenRecord(
  data: CreateDgcGenRecordDto,
): Promise<DgcGenRecord> {
  const res = await pal.createDgcGenRecord({
    body: data,
  });
  return toDgcGenRecord(res.data);
}
