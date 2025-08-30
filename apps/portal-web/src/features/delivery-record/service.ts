"use server";

import { push } from "src/lib/sdk";

import { IResponsePaginated } from "@/types/actions";

import { toDeliveryRecord } from "./dto";

import type { DeliveryRecord, ListDeliveryRecordQuery } from "./type";

// 获取投递记录列表
export async function listDeliveryRecord(
  query: ListDeliveryRecordQuery = {},
): Promise<IResponsePaginated<DeliveryRecord>> {
  const { limit = 20, offset = 0, sort, count, ...filter } = query;
  const res = await push.listDeliveryRecord({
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
    result: res.data.map(toDeliveryRecord),
    total: _total !== null ? Number(_total) : 0,
  };
}

export async function getDeliveryRecord(
  deliveryRecordId: string,
): Promise<DeliveryRecord> {
  const res = await push.getDeliveryRecord({ path: { deliveryRecordId } });
  return toDeliveryRecord(res.data);
}
