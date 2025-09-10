"use server";

import { revalidatePath } from "next/cache";

import type { UpsertFaqPageDto } from "@/features/website-content/dto";
import { upsertFaqContent } from "@/features/website-content/service";
import { makeAction } from "@/lib/action";
import { permissions, routes } from "@/lib/route";

export const upsertSupportAction = makeAction(
  async (langCode: string, data: UpsertFaqPageDto) => {
    const result = await upsertFaqContent(langCode, data);
    revalidatePath(routes.apps.owc.support.path, "layout");
    return result;
  },
  {
    permission: {
      requiredPermissions: [permissions.owc.support.edit],
    },
  },
);
