"use server";

import { pal } from "@/lib/sdk";

import { toVirtualDeviceWithChar } from "./dto";

import type { CountVirtualDevicesData } from "./type";

export async function getVirtualDeviceBySn(sn: string) {
  const res = await pal.getVirtualDeviceBySn({ path: { sn } });
  return toVirtualDeviceWithChar(res.data);
}

export async function countVirtualDevices(query: CountVirtualDevicesData) {
  const res = await pal.countVirtualDevices(query);
  return res.data.count;
}
