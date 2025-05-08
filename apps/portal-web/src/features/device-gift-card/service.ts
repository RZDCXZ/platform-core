"use server";

import { pal } from "@/lib/sdk";
import type { IResponsePaginated } from "@/types/actions";

import { toDeviceGiftCard } from "./dto";

import type { ListDeviceGiftCardsQuery, DeviceGiftCard } from "./type";

export async function listDeviceGiftCards(
  query: ListDeviceGiftCardsQuery = {},
): Promise<IResponsePaginated<DeviceGiftCard>> {
  const { _limit = 10, _offset = 0, _sort, ...filter } = query;
  const res = await pal.listDeviceGiftCards({
    query: {
      _limit,
      _offset,
      _sort,
      ...filter,
    },
  });
  const _total = res.response.headers.get("x-total-count");
  return {
    result: res.data.map(toDeviceGiftCard),
    total: _total !== null ? Number(_total) : 0,
  };
}
