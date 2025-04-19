'use server';

import { getMyInfo } from '@/features/auth';
import { getPartner } from '@/features/partner';
import {
  getPortalAd,
  getPortalAppList,
  getPortalBaseInfo,
  getPortalMenu,
} from '@/features/portal-website-config';
import { makeAction } from '@/lib/action';

export const getBaseInfo = makeAction(async () => {
  return getPortalBaseInfo();
});

export const getLoginUserInfo = makeAction(async () => {
  return getMyInfo();
});

export const getMenu = makeAction(async () => {
  return getPortalMenu();
});

export const getAd = makeAction(async () => {
  return getPortalAd();
});

export const getAppList = makeAction(async () => {
  return getPortalAppList();
});

export const getPartnerByScope = makeAction(async (scope: string) => {
  const partner = await getPartner(`loginNsKey:${scope}`);
  return partner;
});
