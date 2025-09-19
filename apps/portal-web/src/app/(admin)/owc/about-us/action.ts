"use server";

import { revalidatePath } from "next/cache";

import type { UpsertAboutUsPageDto } from "@/features/website-content/about-us/dto";
import { upsertAboutUsContent } from "@/features/website-content/about-us/service";
import { makeAction } from "@/lib/action";
import { permissions, routes } from "@/lib/route";

export const upsertAboutUsPageAction = makeAction(
  async (langCode: string, dto: UpsertAboutUsPageDto) => {
    const result = await upsertAboutUsContent(langCode, dto);
    revalidatePath(routes.apps.owc.aboutUs.path);
    return result;
  },
  {
    permission: {
      requiredPermissions: [permissions.owc.aboutUs.edit],
    },
  },
);
