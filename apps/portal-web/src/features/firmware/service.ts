"use server";

import { pal } from "@/lib/sdk";

import { toFirmware } from "./dto";
import {
  CreateFirmwareDto,
  Firmware,
  ListFirmwareQuery,
  UpdateFirmwareDto,
} from "./type";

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

export async function createFirmware(dto: CreateFirmwareDto) {
  const res = await pal.createFirmware({ body: dto });
  return toFirmware(res.data);
}

export async function updateFirmware(id: string, dto: UpdateFirmwareDto) {
  const res = await pal.updateFirmware({ path: { firmwareId: id }, body: dto });
  return toFirmware(res.data);
}

export async function deleteFirmware(id: string) {
  await pal.deleteFirmware({ path: { firmwareId: id } });
}
