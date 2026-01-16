"use server";

import { revalidatePath } from "next/cache";

import { firmwareErrCodes } from "@/constants";
import {
  createFirmware,
  CreateFirmwareDto,
  deleteFirmware,
  updateFirmware,
  UpdateFirmwareDto,
} from "@/features/firmware";
import { makeAction } from "@/lib/action";
import { permissions, routes } from "@/lib/route";

export const createFirmwareAction = makeAction(
  async (dto: CreateFirmwareDto, isRevalidate = true) => {
    const res = await createFirmware(dto);
    if (isRevalidate) {
      revalidatePath(routes.apps.fm.firmwares.path);
    }
    return res;
  },
  {
    permission: { requiredPermissions: [permissions.fm.firmwares.create] },
    customErrorCodes: firmwareErrCodes,
  },
);

export const updateFirmwareAction = makeAction(
  async (id: string, dto: UpdateFirmwareDto) => {
    const res = await updateFirmware(id, dto);
    revalidatePath(routes.apps.fm.firmwares.path);
    return res;
  },
  {
    permission: {
      requiredPermissions: [permissions.fm.firmwares.edit],
    },
    customErrorCodes: firmwareErrCodes,
  },
);

export const deleteFirmwareAction = makeAction(
  async (id: string) => {
    await deleteFirmware(id);
    revalidatePath(routes.apps.fm.firmwares.path);
    return { success: true };
  },
  {
    permission: {
      requiredPermissions: [permissions.fm.firmwares.delete],
    },
  },
);
