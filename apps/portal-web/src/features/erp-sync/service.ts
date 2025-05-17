"use server";

import { portal } from "@/lib/sdk";
import type { IResponsePaginated } from "@/types/actions";

import { toERPSyncRecord } from "./dto";

import type {
  CreateERPSyncRecordDto,
  ERPSyncRecord,
  ListErpSyncRecordQuery,
} from "./types";

export async function listErpSyncRecord(
  query: ListErpSyncRecordQuery = {},
): Promise<IResponsePaginated<ERPSyncRecord>> {
  const { limit = 10, offset = 0, sort, ...filter } = query;
  const res = await portal.listErpSyncRecord({
    query: {
      _limit: limit,
      _offset: offset,
      _sort: sort,
      ...filter,
    },
  });
  const _total = res.response.headers.get("x-total-count");
  return {
    result: res.data.map(toERPSyncRecord),
    total: _total !== null ? Number(_total) : 0,
  };
}

export async function createErpSyncRecord(
  dto: CreateERPSyncRecordDto,
): Promise<ERPSyncRecord> {
  const res = await portal.createErpSyncRecord({
    body: dto,
  });
  return toERPSyncRecord(res.data);
}

export async function deleteErpSyncRecord(id: string): Promise<void> {
  const res = await portal.deleteErpSyncRecord({
    path: {
      recordId: id,
    },
  });
  return res.data;
}
