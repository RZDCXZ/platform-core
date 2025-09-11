"use server";

import { revalidatePath } from "next/cache";

import type { UpsertApplicationPageDto } from "@/features/website-content/application/dto";
import { upsertApplicationContent } from "@/features/website-content/application/service";
import { makeAction } from "@/lib/action";
import { permissions, routes } from "@/lib/route";

export const upsertApplicationAction = makeAction(
  async (langCode: string, dto: UpsertApplicationPageDto) => {
    const result = await upsertApplicationContent(langCode, dto);
    revalidatePath(routes.apps.owc.application.path);
    return result;
  },
  {
    permission: {
      requiredPermissions: [permissions.owc.application.edit],
    },
  },
);
