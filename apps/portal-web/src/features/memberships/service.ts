"use server";

import { pal } from "@/lib/sdk";

import { toMembership } from "./dto";
import { RedeemByCodeDto, RedeemByGicCodeDto } from "./type";
import { toCampaign } from "../campaign";
import { toGeneralCampaign } from "../general-campaign";

export async function getMembershipByUser(uid: string) {
  const res = await pal.getMembershipByUser({
    body: {
      uid,
    },
  });
  return toMembership(res.data);
}

export async function redeemMembershipByCode(dto: RedeemByCodeDto) {
  const res = await pal.redeemMembershipByCode({
    body: dto,
  });
  return toCampaign(res.data.campaign);
}

export async function redeemMembershipByGicCode(dto: RedeemByGicCodeDto) {
  const res = await pal.redeemMembershipByGicCode({
    body: dto,
  });
  return toGeneralCampaign(res.data.generalCampaign);
}
