"use server";

import { pal } from "@/lib/sdk";

import { toFirmware } from "./dto";
import { Firmware, ListFirmwareQuery } from "./type";

export async function listFirmwares(
  query: ListFirmwareQuery = {},
): Promise<{ result: Firmware[]; total: number }> {
  const { limit, offset, sort, count, ...filter } = query;
  const res = await pal.listFirmwares({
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
    result: res.data.map(toFirmware),
    total: _total !== null ? Number(_total) : 0,
  };
}
