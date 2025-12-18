"use server";

import { revalidatePath } from "next/cache";

import {
  createDeviceMfr,
  listDeviceMfrs,
  updateDeviceMfr,
} from "@/features/device-mfr";
import type {
  CreateDeviceMfrDto,
  ListDeviceMfrQuery,
  UpdateDeviceMfrDto,
} from "@/features/device-mfr";
import { makeAction } from "@/lib/action";
import { permissions, routes } from "@/lib/route";

export const listManufacturers = makeAction(
  async (query: ListDeviceMfrQuery) => {
    const res = await listDeviceMfrs(query);
    return res;
  },
  {
    permission: {
      requiredPermissions: [permissions.dlm.deviceMfr.view],
    },
  },
);

export const createManufacturer = makeAction(
  async (dto: CreateDeviceMfrDto) => {
    const res = await createDeviceMfr(dto);
    revalidatePath(routes.apps.dlm.deviceMfr.index.path);
    return res;
  },
  {
    permission: {
      requiredPermissions: [permissions.dlm.deviceMfr.create],
    },
  },
);

export const updateManufacturerAction = makeAction(
  async (id: string, dto: UpdateDeviceMfrDto) => {
    const res = await updateDeviceMfr(id, dto);
    revalidatePath(routes.apps.dlm.deviceMfr.index.path);
    return res;
  },
  {
    permission: {
      requiredPermissions: [permissions.dlm.deviceMfr.edit],
    },
  },
);
