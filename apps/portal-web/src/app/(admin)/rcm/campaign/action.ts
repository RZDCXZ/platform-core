"use server";

import { revalidatePath } from "next/cache";

import { campaignErrCodes } from "@/constants";
import type { CreateCampaignDto } from "@/features/campaign";
import { createCampaign } from "@/features/campaign/service";
import { makeAction } from "@/lib/action";
import { permissions, routes } from "@/lib/route";

export const createCampaignAction = makeAction(
  async (dto: CreateCampaignDto) => {
    const created = await createCampaign(dto);
    revalidatePath(routes.apps.rcm.campaign.path, "layout");
    return created;
  },
  {
    permission: {
      requiredPermissions: [permissions.rcm.campaign.create],
    },
    customErrorCodes: campaignErrCodes,
  },
);
