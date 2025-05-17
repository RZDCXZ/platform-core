"use server";

import { aiot } from "src/lib/sdk";

import { toGear } from "./dto";

import type {
  CountProjectGearsData,
  Gear,
  GetProjectGearBySnData,
  GetProjectGearData,
} from "./type";
import type { Gear as BaseGear } from "@haivivi/aiot-sdk-ts-fetch";

export async function getProjectGear(data: GetProjectGearData): Promise<Gear> {
  const res = await aiot.getProjectGear(data);
  return toGear(res.data);
}

export async function getProjectGearBySn(
  data: GetProjectGearBySnData,
): Promise<Gear> {
  const res = await aiot.getProjectGearBySn(data);
  return toGear(res.data as BaseGear);
}

export async function countProjectGears(
  data: CountProjectGearsData,
): Promise<number> {
  const res = await aiot.countProjectGears(data);
  return res.data.count;
}
