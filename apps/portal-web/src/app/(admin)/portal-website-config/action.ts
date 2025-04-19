"use server";

import { revalidatePath } from "next/cache";

import type {
  PortalApp,
  PortalMenuItem,
  UpsertPortalBaseInfoDto,
} from "@/features/portal-website-config";
import {
  getPortalAd,
  getPortalAppList,
  getPortalBaseInfo,
  getPortalMenu,
  upsertPortalAd,
  upsertPortalAppList,
  upsertPortalBaseInfo,
  upsertPortalMenu,
} from "@/features/portal-website-config";
import { makeAction } from "@/lib/action";
import { permissions } from "@/lib/routes";

export const getBaseInfo = makeAction(
  async () => {
    return getPortalBaseInfo();
  },
  {
    permission: {
      requiredRoles: permissions.portalWebsiteConfig.view,
    },
  },
);

export const upsertBaseInfo = makeAction(
  async (dto: UpsertPortalBaseInfoDto) => {
    return upsertPortalBaseInfo(dto);
  },
  {
    permission: {
      requiredRoles: permissions.portalWebsiteConfig.edit,
    },
  },
);

export const getMenu = makeAction(
  async () => {
    return getPortalMenu();
  },
  {
    permission: {
      requiredRoles: permissions.portalWebsiteConfig.view,
    },
  },
);

export const upsertMenu = makeAction(
  async (items: PortalMenuItem[]) => {
    const res = await upsertPortalMenu({
      items,
    });
    revalidatePath("portal-website-config/menu");
    return res;
  },
  {
    permission: {
      requiredRoles: permissions.portalWebsiteConfig.edit,
    },
  },
);

export const getAd = makeAction(
  async () => {
    return getPortalAd();
  },
  {
    permission: {
      requiredRoles: permissions.portalWebsiteConfig.view,
    },
  },
);

export const upsertAd = makeAction(
  async (images: string[]) => {
    const res = await upsertPortalAd({
      images,
    });
    revalidatePath("portal-website-config/ad");
    return res;
  },
  {
    permission: {
      requiredRoles: permissions.portalWebsiteConfig.edit,
    },
  },
);

export const getAppList = makeAction(
  async () => {
    return getPortalAppList();
  },
  {
    permission: {
      requiredRoles: permissions.portalWebsiteConfig.view,
    },
  },
);

export const upsertAppList = makeAction(
  async (appList: PortalApp[]) => {
    const res = await upsertPortalAppList({
      items: appList,
    });
    revalidatePath("portal-website-config/app");
    return res;
  },
  {
    permission: {
      requiredRoles: permissions.portalWebsiteConfig.edit,
    },
  },
);
