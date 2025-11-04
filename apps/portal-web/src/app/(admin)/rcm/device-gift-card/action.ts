"use server";

import { revalidatePath } from "next/cache";

import { deviceGiftCardErrCodes } from "@/constants";
import { redeemMembershipByCode } from "@/features/memberships";
import { makeAction } from "@/lib/action";
import { permissions, routes } from "@/lib/route";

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
    customErrorCodes: deviceGiftCardErrCodes,
  },
);
