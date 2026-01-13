"use server";

import { pal } from "@/lib/sdk";
import type { IResponsePaginated } from "@/types/actions";

import { toGearCheckInRecord } from "./dto";

import type { GearCheckInRecord, ListGearCheckInRecordsQuery } from "./type";

export async function listGearCheckInRecords(
  query: ListGearCheckInRecordsQuery = {},
): Promise<IResponsePaginated<GearCheckInRecord>> {
  const { limit = 20, offset = 0, sort, userScope, ...filter } = query;
  const res = await pal.listGearCheckInRecords({
    query: {
      _limit: limit,
      _offset: offset,
      _sort: sort,
      userScope: userScope
        ? Array.isArray(userScope)
          ? userScope
          : [userScope]
        : undefined,
      ...filter,
    },
  });
  const _total = res.response.headers.get("x-total-count");
  return {
    result: res.data.map(toGearCheckInRecord),
    total: _total !== null ? Number(_total) : 0,
  };
}
