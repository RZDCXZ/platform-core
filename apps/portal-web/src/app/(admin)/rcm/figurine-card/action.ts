"use server";

import { revalidatePath } from "next/cache";

import { figurineCardErrCodes } from "@/constants";
import {
  createFigurineCard,
  CreateFigurineCardDto,
  deleteFigurineCard,
  redeemFigurineCard,
  RedeemFigurineCardData,
} from "@/features/figurine-card";
import { makeAction } from "@/lib/action";
import { permissions, routes } from "@/lib/route";

export const redeemFigurineCardAction = makeAction(
  async (data: RedeemFigurineCardData) => {
    const res = await redeemFigurineCard(data);
    revalidatePath(routes.apps.rcm.figurineCard.path);
    return res;
  },
  {
    permission: {
      requiredPermissions: [permissions.rcm.figurineCard.redeem],
    },
    customErrorCodes: figurineCardErrCodes,
  },
);

export const createFigurineCardAction = makeAction(
  async (query: CreateFigurineCardDto) => {
    const res = await createFigurineCard(query);
    revalidatePath(routes.apps.rcm.figurineCard.path);
    return res;
  },
  {
    permission: {
      requiredPermissions: [permissions.rcm.figurineCard.create],
    },
    customErrorCodes: figurineCardErrCodes,
  },
);

export const deleteFigurineCardAction = makeAction(
  async (id: string) => {
    await deleteFigurineCard(id);
    revalidatePath(routes.apps.rcm.figurineCard.path);
  },
  {
    permission: {
      requiredPermissions: [permissions.rcm.figurineCard.delete],
    },
  },
);
