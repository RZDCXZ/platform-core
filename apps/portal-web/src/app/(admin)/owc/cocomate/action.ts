"use server";

import { revalidatePath } from "next/cache";

import type { UpsertCocomatePageDto } from "@/features/website-content/dto";
import { upsertCocomatePage } from "@/features/website-content/service";
import { makeAction } from "@/lib/action";
import { permissions, routes } from "@/lib/route";

export const upsertCocomatePageAction = makeAction(
  async (langCode: string, dto: UpsertCocomatePageDto) => {
    const result = await upsertCocomatePage(langCode, dto);
    revalidatePath(routes.apps.owc.cocomate.path);
    return result;
  },
  {
    permission: {
      requiredPermissions: [permissions.owc.cocomate.edit],
    },
  },
);
