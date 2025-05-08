"use server";

import { getMyInfo } from "@/features/auth";
import { getPartner } from "@/features/partner";
import {
  getPortalAd,
  getPortalAppList,
  getPortalBaseInfo,
  getPortalMenu,
} from "@/features/portal-website-config";
import { makeAction } from "@/lib/action";

export const getBaseInfo = makeAction(async () => getPortalBaseInfo());

export const getLoginUserInfo = makeAction(async () => getMyInfo());

export const getMenu = makeAction(async () => getPortalMenu());

export const getAd = makeAction(async () => getPortalAd());

export const getAppList = makeAction(async () => getPortalAppList());

export const getPartnerByScope = makeAction(async (scope: string) => {
  const partner = await getPartner(`loginNsKey:${scope}`);
  return partner;
});
