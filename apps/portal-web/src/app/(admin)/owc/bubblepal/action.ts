"use server";

import { revalidatePath } from "next/cache";

import type { UpsertProductDetailPageDto } from "@/features/website-content/dto";
import { upsertProductDetailPage } from "@/features/website-content/service";
import { makeAction } from "@/lib/action";
import { permissions, routes } from "@/lib/route";

export const upsertProductDetailPageAction = makeAction(
  async (dto: UpsertProductDetailPageDto) => {
    const result = await upsertProductDetailPage("zh", dto);
    revalidatePath(routes.apps.owc.bubblepal.path);
    return result;
  },
  {
    permission: {
      requiredPermissions: [permissions.owc.bubblepal.edit],
    },
  },
);
