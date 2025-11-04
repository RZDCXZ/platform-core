"use server";

import { revalidatePath } from "next/cache";

import { figurineCardErrCodes } from "@/constants";
import {
  createFigurineCard,
  type CreateFigurineCardDto,
} from "@/features/figurine-card";
import { makeAction } from "@/lib/action";
import { permissions, routes } from "@/lib/route";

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
