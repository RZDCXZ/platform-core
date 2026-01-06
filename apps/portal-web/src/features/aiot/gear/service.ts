"use server";

import { aiot } from "src/lib/sdk";

import { settings } from "@/config";

import { toGear } from "./dto";

import type {
  CountProjectGearsData,
  Gear,
  GearStateResult,
  GetProjectGearData,
  ListProjectGearsQuery,
} from "./type";

export async function getGearState(gearId: string): Promise<GearStateResult> {
  const res = await aiot.getGearState({
    path: {
      gearSearchCriteria: gearId,
      projectSearchCriteria: `key:${settings.aiot.project.key}`,
    },
  });
  return res.data;
}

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

export async function listProjectGears(
  searchCriteria: string,
  query: ListProjectGearsQuery,
) {
  const { limit, offset, sort, count, ...rest } = query;
  const res = await aiot.listProjectGears({
    path: { projectSearchCriteria: searchCriteria },
    query: {
      _limit: limit,
      _offset: offset,
      _sort: sort,
      _count: count,
      ...rest,
    },
  });
  const _total = res.response.headers.get("x-total-count");
  return {
    gears: res.data.map(toGear),
    total: _total !== null ? Number(_total) : undefined,
  };
}

export async function createProjectGear(
  projectSearchCriteria: string,
  dto: { eid: string; sn: string },
): Promise<Gear> {
  const res = await aiot.createProjectGear({
    path: { projectSearchCriteria },
    body: dto,
  });
  return toGear(res.data);
}

export async function updateProjectGear(
  projectSearchCriteria: string,
  gearSearchCriteria: string,
  dto: { eid?: string; sn?: string; bindTo?: string; data?: string },
): Promise<Gear> {
  const res = await aiot.updateProjectGear({
    path: {
      projectSearchCriteria,
      gearSearchCriteria,
    },
    body: dto,
  });
  return toGear(res.data);
}
