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
import { permissions, routes } from "@/lib/route";

export const getBaseInfo = makeAction(
  async () => {
    return getPortalBaseInfo();
  },
  {
    permission: {
      requiredPermissions: [permissions.portalWebsiteConfig.view],
    },
  },
);

export const upsertBaseInfo = makeAction(
  async (dto: UpsertPortalBaseInfoDto) => {
    const res = upsertPortalBaseInfo(dto);
    revalidatePath(routes.apps.portalWebsiteConfig.menu.index.path);
    return res;
  },
  {
    permission: {
      requiredPermissions: [permissions.portalWebsiteConfig.edit],
    },
  },
);

export const getMenu = makeAction(
  async () => {
    return getPortalMenu();
  },
  {
    permission: {
      requiredPermissions: [permissions.portalWebsiteConfig.view],
    },
  },
);

export const upsertMenu = makeAction(
  async (items: PortalMenuItem[]) => {
    const res = await upsertPortalMenu({
      items,
    });
    revalidatePath(routes.apps.portalWebsiteConfig.menu.index.path);
    return res;
  },
  {
    permission: {
      requiredPermissions: [permissions.portalWebsiteConfig.edit],
    },
  },
);

export const getAd = makeAction(
  async () => {
    return getPortalAd();
  },
  {
    permission: {
      requiredPermissions: [permissions.portalWebsiteConfig.view],
    },
  },
);

export const upsertAd = makeAction(
  async (images: string[]) => {
    const res = await upsertPortalAd({
      images,
    });
    revalidatePath(routes.apps.portalWebsiteConfig.ad.index.path);
    return res;
  },
  {
    permission: {
      requiredPermissions: [permissions.portalWebsiteConfig.edit],
    },
  },
);

export const getAppList = makeAction(
  async () => {
    return getPortalAppList();
  },
  {
    permission: {
      requiredPermissions: [permissions.portalWebsiteConfig.view],
    },
  },
);

export const upsertAppList = makeAction(
  async (appList: PortalApp[]) => {
    const res = await upsertPortalAppList({
      items: appList,
    });
    revalidatePath(routes.apps.portalWebsiteConfig.app.index.path);
    return res;
  },
  {
    permission: {
      requiredPermissions: [permissions.portalWebsiteConfig.edit],
    },
  },
);
