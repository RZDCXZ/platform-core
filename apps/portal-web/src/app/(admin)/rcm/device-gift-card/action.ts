"use server";

import { revalidatePath } from "next/cache";

import {
  deviceGiftCardErrCodes,
  redeemDeviceGiftCardErrCodes,
} from "@/constants";
import {
  createDeviceGiftCard,
  deleteDeviceGiftCard,
  updateDeviceGiftCard,
  UpdateDeviceGiftCardDto,
  type CreateDeviceGiftCardDto,
} from "@/features/device-gift-card";
import { redeemMembershipByCode } from "@/features/memberships";
import { makeAction } from "@/lib/action";
import { permissions, routes } from "@/lib/route";

export const createDeviceGiftCardAction = makeAction(
  async (data: CreateDeviceGiftCardDto) => {
    // 拼接 DGC 前缀
    const dataWithPrefix = {
      ...data,
      code: `DGC${data.code}`,
    };
    const res = await createDeviceGiftCard(dataWithPrefix);
    revalidatePath(routes.apps.rcm.deviceGiftCard.path);
    return res;
  },
  {
    permission: {
      requiredPermissions: [permissions.rcm.deviceGiftCard.create],
    },
    customErrorCodes: deviceGiftCardErrCodes,
  },
);

export const redeemDeviceGiftCardAction = makeAction(
  async (data: { uid: string; code: string }) => {
    const res = await redeemMembershipByCode({
      uid: data.uid,
      code: data.code,
    });
    revalidatePath(routes.apps.rcm.deviceGiftCard.path);
    return res;
  },
  {
    permission: {
      requiredPermissions: [permissions.rcm.deviceGiftCard.redeem],
    },
    customErrorCodes: redeemDeviceGiftCardErrCodes,
  },
);

export const deleteDeviceGiftCardAction = makeAction(
  async (id: string) => {
    await deleteDeviceGiftCard(id);
    revalidatePath(routes.apps.rcm.deviceGiftCard.path);
  },
  {
    permission: {
      requiredPermissions: [permissions.rcm.deviceGiftCard.delete],
    },
    customErrorCodes: deviceGiftCardErrCodes,
  },
);

export const updateDeviceGiftCardAction = makeAction(
  async (id: string, data: UpdateDeviceGiftCardDto) => {
    const res = await updateDeviceGiftCard(id, data);
    revalidatePath(routes.apps.rcm.deviceGiftCard.path);
    return res;
  },
  {
    permission: {
      requiredPermissions: [permissions.rcm.deviceGiftCard.edit],
    },
    customErrorCodes: deviceGiftCardErrCodes,
  },
);
