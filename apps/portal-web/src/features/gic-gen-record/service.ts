"use server";

import { pal } from "@/lib/sdk";
import type { IResponsePaginated } from "@/types/actions";

import { toGicGenRecord } from "./dto";

import type {
  CreateGicGenRecordDto,
  GicGenRecord,
  ListGicGenRecordsQuery,
  UpdateGicStatusDto,
} from "./type";

export async function listGicGenRecords(
  query: ListGicGenRecordsQuery = {},
): Promise<IResponsePaginated<GicGenRecord>> {
  const { limit = 20, offset = 0, sort, ...filter } = query;
  const res = await pal.listGicGenRecords({
    query: {
      _limit: limit,
      _offset: offset,
      _sort: sort,
      ...filter,
    },
  });
  const _total = res.response.headers.get("x-total-count");
  return {
    result: res.data.map(toGicGenRecord),
    total: _total !== null ? Number(_total) : 0,
  };
}

export async function updateGicStatus(
  gicGenRecordId: string,
  dto: UpdateGicStatusDto,
): Promise<void> {
  await pal.updateGicStatus({
    path: { gicGenRecordId },
    body: dto,
  });
}

export async function createGicGenRecord(
  data: CreateGicGenRecordDto,
): Promise<GicGenRecord> {
  const res = await pal.createGicGenRecord({
    body: data,
  });
  return toGicGenRecord(res.data);
}
