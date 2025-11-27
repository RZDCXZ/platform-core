"use server";

import { revalidatePath } from "next/cache";

import { giftCardErrCodes } from "@/constants";
import {
  deleteGiftCard,
  updateGiftCard,
  type UpdateGiftCardDto,
} from "@/features/gift-card";
import { makeAction } from "@/lib/action";
import { permissions, routes } from "@/lib/route";

export const deleteGiftCardAction = makeAction(
  async (id: string) => {
    await deleteGiftCard(id);
    revalidatePath(routes.apps.rcm.giftCard.path);
  },
  {
    permission: {
      requiredPermissions: [permissions.rcm.giftCard.delete],
    },
    customErrorCodes: giftCardErrCodes,
  },
);

export const updateGiftCardAction = makeAction(
  async (id: string, data: UpdateGiftCardDto) => {
    const res = await updateGiftCard(id, data);
    revalidatePath(routes.apps.rcm.giftCard.path, "layout");
    return res;
  },
  {
    permission: {
      requiredPermissions: [permissions.rcm.giftCard.edit],
    },
    customErrorCodes: giftCardErrCodes,
  },
);
