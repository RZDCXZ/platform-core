"use server";

import { getPlaylist } from "@/features/playlist";
import { pal } from "@/lib/sdk";

import { toVirtualDeviceWithChar } from "./dto";

import type { CountVirtualDevicesData, ListVirtualDevicesData } from "./type";

export async function getVirtualDeviceBySn(sn: string) {
  const res = await pal.getVirtualDeviceBySn({ path: { sn } });
  const vd = toVirtualDeviceWithChar(res.data);

  // 填充 playlist
  const playlist = vd.playlistId
    ? await getPlaylist(vd.playlistId).catch(() => undefined)
    : undefined;

  return { ...vd, playlist };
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
