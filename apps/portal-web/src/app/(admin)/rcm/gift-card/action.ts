"use server";

import { revalidatePath } from "next/cache";

import { giftCardErrCodes } from "@/constants";
import { deleteGiftCard } from "@/features/gift-card/service";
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
