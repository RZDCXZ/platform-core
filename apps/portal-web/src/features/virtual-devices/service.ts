"use server";

import { pal } from "@/lib/sdk";

import { toVirtualDeviceWithChar } from "./dto";

import type { CountVirtualDevicesData, ListVirtualDevicesData } from "./type";

export async function getVirtualDeviceBySn(sn: string) {
  const res = await pal.getVirtualDeviceBySn({ path: { sn } });
  return toVirtualDeviceWithChar(res.data);
}

export async function countVirtualDevices(query: CountVirtualDevicesData) {
  const res = await pal.countVirtualDevices(query);
  return res.data.count;
}

export async function listVirtualDevices(query: ListVirtualDevicesData) {
  const { limit, offset, sort, count = true, ...filter } = query;
  const res = await pal.listVirtualDevices({
    query: {
      _limit: limit,
      _offset: offset,
      _sort: sort,
      _count: count,
      ...filter,
    },
  });
  return res.data;
}
