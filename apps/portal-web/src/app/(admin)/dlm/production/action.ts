"use server";

import { revalidatePath } from "next/cache";

import { createDeviceGenRecord } from "@/features/device-gen-record";
import type { CreateDeviceGenRecordData } from "@/features/device-gen-record";
import { makeAction } from "@/lib/action";
import { routes } from "@/lib/route";

export const createProductionPlan = makeAction(
  async (data: CreateDeviceGenRecordData) => {
    const created = await createDeviceGenRecord(data);
    revalidatePath(routes.apps.dlm.production.index.path);
    return created;
  },
);
