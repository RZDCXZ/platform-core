"use server";

import { revalidatePath } from "next/cache";

import { generalCampaignErrCodes } from "@/constants";
import { createGeneralCampaign, CreateGeneralCampaignDto, deleteGeneralCampaign } from "@/features/general-campaign";
import { listGiftCards } from "@/features/gift-card";
import { makeAction } from "@/lib/action";
import { permissions, routes } from "@/lib/route";

export const listGiftCardByGeneralCampaignId = makeAction(
  async (generalCampaignId: string) => {
    const res = await listGiftCards({
      generalCampaignId,
      _limit: 1,
      _count: false,
    });
    return res;
  },
  {
    permission: {
      requiredPermissions: [permissions.rcm.generalCampaign.delete],
    },
  },
);

export const deleteGeneralCampaignAction = makeAction(
  async (generalCampaignId: string) => {
    await deleteGeneralCampaign(generalCampaignId);
    revalidatePath(routes.apps.rcm.generalCampaign.path, "layout");
  },
  {
    permission: {
      requiredPermissions: [permissions.rcm.generalCampaign.delete],
    },
  },
);

export const createGeneralCampaignAction = makeAction(
  async (dto: CreateGeneralCampaignDto) => {
    const created = await createGeneralCampaign(dto);
    revalidatePath(routes.apps.rcm.generalCampaign.path, "layout");
    return created;
  },
  {
    permission: {
      requiredPermissions: [permissions.rcm.generalCampaign.create],
    },
    customErrorCodes: generalCampaignErrCodes,
  },
);
