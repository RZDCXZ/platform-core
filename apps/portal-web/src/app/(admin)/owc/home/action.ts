"use server";

import { revalidatePath } from "next/cache";

import type { UpsertHomePageDto } from "@/features/website-content/dto";
import { upsertHomePage } from "@/features/website-content/service";
import { makeAction } from "@/lib/action";
import { permissions, routes } from "@/lib/route";

export const upsertHomePageAction = makeAction(
  async (langCode: string, dto: UpsertHomePageDto) => {
    const result = await upsertHomePage(langCode, dto);
    revalidatePath(routes.apps.owc.home.path);
    return result;
  },
  {
    permission: {
      requiredPermissions: [permissions.owc.home.edit],
    },
  },
);
