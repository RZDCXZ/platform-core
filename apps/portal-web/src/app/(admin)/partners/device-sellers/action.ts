"use server";

import { revalidatePath } from "next/cache";

import {
  createDeviceSeller,
  updateDeviceSeller,
} from "@/features/device-seller/service";
import type { UpdateDeviceSellerDto } from "@/features/device-seller/types";
import { makeAction } from "@/lib/action";
import { routes, permissions } from "@/lib/route";

import type { CreateDeviceSellerSchemaType } from "./schema";

// 创建销售渠道
export const createDeviceSellerAction = makeAction(
  async (data: CreateDeviceSellerSchemaType) => {
    const result = await createDeviceSeller(data);
    revalidatePath(routes.apps.partner.deviceSellers.path);
    return result;
  },
  {
    permission: {
      requiredPermissions: [permissions.partner.deviceSeller.create],
    },
  },
);

// 更新销售渠道
export const updateDeviceSellerAction = makeAction(
  async (id: string, data: UpdateDeviceSellerDto) => {
    const result = await updateDeviceSeller(id, data);
    revalidatePath(routes.apps.partner.deviceSellers.path);
    return result;
  },
  {
    permission: {
      requiredPermissions: [permissions.partner.deviceSeller.edit],
    },
  },
);
