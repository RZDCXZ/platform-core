"use server";

import { revalidatePath } from "next/cache";

import { campaignErrCodes } from "@/constants";
import type { CreateCampaignDto, UpdateCampaignDto } from "@/features/campaign";
import {
  createCampaign,
  deleteCampaign,
  updateCampaign,
} from "@/features/campaign/service";
import { listDeviceGiftCards } from "@/features/device-gift-card";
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

export const listDeviceGiftCardByCampaignId = makeAction(
  async (campaignId: string) => {
    const res = await listDeviceGiftCards({
      campaignId,
      limit: 1,
      count: false,
    });
    return res;
  },
  {
    permission: {
      requiredPermissions: [permissions.rcm.campaign.delete],
    },
  },
);

export const deleteCampaignAction = makeAction(
  async (campaignId: string) => {
    await deleteCampaign(campaignId);
    revalidatePath(routes.apps.rcm.campaign.path, "layout");
  },
  {
    permission: {
      requiredPermissions: [permissions.rcm.campaign.delete],
    },
  },
);

export const updateCampaignAction = makeAction(
  async (id: string, dto: UpdateCampaignDto) => {
    const updated = await updateCampaign(id, dto);
    revalidatePath(routes.apps.rcm.campaign.path, "layout");
    return updated;
  },
  {
    permission: {
      requiredPermissions: [permissions.rcm.campaign.edit],
    },
    customErrorCodes: campaignErrCodes,
  },
);
