"use server";

import { aiot } from "src/lib/sdk";

import { toGear } from "./dto";

import type { CountProjectGearsData, Gear, GetProjectGearData } from "./type";

export async function getProjectGear(data: GetProjectGearData): Promise<Gear> {
  const res = await aiot.getProjectGear(data);
  return toGear(res.data);
}

export async function countProjectGears(
  data: CountProjectGearsData,
): Promise<number> {
  const res = await aiot.countProjectGears(data);
  return res.data.count;
}
