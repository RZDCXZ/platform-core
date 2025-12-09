"use server";

import { pal } from "@/lib/sdk";
import type { IResponsePaginated } from "@/types/actions";

import { toDeviceGiftCard } from "./dto";

import type {
  ListDeviceGiftCardsQuery,
  DeviceGiftCard,
  GetDeviceGiftCardData,
  CreateDeviceGiftCardDto,
  UpdateDeviceGiftCardDto,
} from "./type";

export async function listDeviceGiftCards(
  query: ListDeviceGiftCardsQuery = {},
): Promise<IResponsePaginated<DeviceGiftCard>> {
  const { limit = 10, offset = 0, sort, count, ...filter } = query;
  const res = await pal.listDeviceGiftCards({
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
    result: res.data.map(toDeviceGiftCard),
    total: _total !== null ? Number(_total) : 0,
  };
}

export async function getDeviceGiftCard(
  data: GetDeviceGiftCardData,
): Promise<DeviceGiftCard> {
  const res = await pal.getDeviceGiftCard(data);
  return toDeviceGiftCard(res.data);
}

export async function createDeviceGiftCard(
  data: CreateDeviceGiftCardDto,
): Promise<DeviceGiftCard> {
  const res = await pal.createDeviceGiftCard({ body: data });
  return toDeviceGiftCard(res.data);
}

export async function deleteDeviceGiftCard(id: string): Promise<void> {
  await pal.deleteDeviceGiftCard({
    path: {
      searchCriteria: id,
    },
  });
}

export async function updateDeviceGiftCard(
  id: string,
  data: UpdateDeviceGiftCardDto,
): Promise<DeviceGiftCard> {
  const res = await pal.updateDeviceGiftCard({
    path: {
      searchCriteria: id,
    },
    body: data,
  });
  return toDeviceGiftCard(res.data);
}

export async function suggestDeviceGiftCardTags(): Promise<string[]> {
  const res = await pal.suggestDeviceGiftCardTags({
    query: {
      _limit: 1000,
      _count: false,
    },
  });
  return res.data;
}
