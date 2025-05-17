"use server";

import { aiot } from "src/lib/sdk";

import { settings } from "@/config";

export async function getGearState(gearId: string): Promise<unknown> {
  const res = await aiot.getGearState({
    path: {
      gearId,
      projectKeyOrId: settings.aiot.project.key,
    },
  });
  return res.data;
}
