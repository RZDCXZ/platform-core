"use server";

import { revalidatePath } from "next/cache";

import { generalCampaignErrCodes } from "@/constants";
import {
  createGeneralCampaign,
  CreateGeneralCampaignDto,
  deleteGeneralCampaign,
  updateGeneralCampaign,
  UpdateGeneralCampaignDto,
} from "@/features/general-campaign";
import { listGiftCards } from "@/features/gift-card";
import { makeAction } from "@/lib/action";
import { permissions, routes } from "@/lib/route";

export const listGiftCardByGeneralCampaignId = makeAction(
  async (generalCampaignId: string) => {
    const res = await listGiftCards({
      generalCampaignId,
      limit: 1,
      count: false,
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

export const updateGeneralCampaignAction = makeAction(
  async (generalCampaignId: string, dto: UpdateGeneralCampaignDto) => {
    const updated = await updateGeneralCampaign(generalCampaignId, dto);
    revalidatePath(routes.apps.rcm.generalCampaign.path, "layout");
    return updated;
  },
  {
    permission: {
      requiredPermissions: [permissions.rcm.generalCampaign.edit],
    },
    customErrorCodes: generalCampaignErrCodes,
  },
);
