"use server";

import { pal } from "@/lib/sdk";
import type { IResponsePaginated } from "@/types/actions";

import { toUserCheckInRecord } from "./dto";

import type { ListUserCheckInRecordsQuery, UserCheckInRecord } from "./type";

export async function listUserCheckInRecords(
  query: ListUserCheckInRecordsQuery = {},
): Promise<IResponsePaginated<UserCheckInRecord>> {
  const { limit = 20, offset = 0, sort, userScope, ...filter } = query;
  const res = await pal.listUserCheckInRecords({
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
    result: res.data.map(toUserCheckInRecord),
    total: _total !== null ? Number(_total) : 0,
  };
}
