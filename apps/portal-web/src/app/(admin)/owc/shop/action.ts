"use server";

import { revalidatePath } from "next/cache";

import type { UpsertShopDto } from "@/features/website-content/dto";
import { upsertShop } from "@/features/website-content/service";
import { makeAction } from "@/lib/action";
import { permissions, routes } from "@/lib/route";

export const upsertShopAction = makeAction(
  async (langCode: string, dto: UpsertShopDto) => {
    const result = await upsertShop(langCode, dto);
    revalidatePath(routes.apps.owc.shop.path);
    return result;
  },
  {
    permission: {
      requiredPermissions: [permissions.owc.shop.edit],
    },
  },
);
