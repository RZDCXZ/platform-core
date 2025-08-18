"use server";

import { portal } from "src/lib/sdk";

import {
  toPortalAd,
  toPortalApp,
  toPortalBaseInfo,
  toPortalMenu,
  toPortalPushConfig,
} from "./dto";

import type {
  PortalAd,
  PortalApp,
  PortalBaseInfo,
  PortalMenu,
  PortalPushConfig,
  UpsertPortalAdDto,
  UpsertPortalAppListDto,
  UpsertPortalBaseInfoDto,
  UpsertPortalMenuDto,
  UpsertPortalPushConfigDto,
} from "./types";

/**
 * 获取基本信息
 * @returns portal 基本信息
 */
export async function getPortalBaseInfo(): Promise<PortalBaseInfo | null> {
  try {
    const res = await portal.getPortalBaseinfo();
    return toPortalBaseInfo(res.data);
  } catch {
    return null;
  }
}

/**
 * 修改基本信息
 * @returns portal 基本信息
 */
export async function upsertPortalBaseInfo(
  dto: UpsertPortalBaseInfoDto,
): Promise<PortalBaseInfo> {
  const res = await portal.upsertPortalBaseinfo({ body: dto });
  return toPortalBaseInfo(res.data);
}

/**
 * 获取菜单
 * @returns portal 菜单
 */
export async function getPortalMenu(): Promise<PortalMenu | null> {
  try {
    const res = await portal.getPortalMenu();
    return toPortalMenu(res.data);
  } catch {
    return null;
  }
}

/**
 * 修改菜单
 * @returns portal 菜单
 */
export async function upsertPortalMenu(
  dto: UpsertPortalMenuDto,
): Promise<PortalMenu> {
  const res = await portal.upsertPortalMenu({ body: dto });
  return toPortalMenu(res.data);
}

/**
 * 获取广告图片
 * @returns portal 广告图片
 */
export async function getPortalAd(): Promise<PortalAd | null> {
  try {
    const res = await portal.getPortalAd();
    return toPortalAd(res.data);
  } catch {
    return null;
  }
}

/**
 * 修改广告图片
 * @returns portal 广告图片
 */
export async function upsertPortalAd(
  dto: UpsertPortalAdDto,
): Promise<PortalAd> {
  const res = await portal.upsertPortalAd({ body: dto });
  return toPortalAd(res.data);
}

/**
 * 获取 app 列表
 * @returns portal app 列表
 */
export async function getPortalAppList(): Promise<PortalApp[]> {
  try {
    const res = await portal.getPortalAppList();
    return res.data.items.map(toPortalApp);
  } catch {
    return [];
  }
}

/**
 * 修改 app 列表
 * @returns portal app 列表
 */
export async function upsertPortalAppList(
  dto: UpsertPortalAppListDto,
): Promise<PortalApp[]> {
  const res = await portal.upsertPortalAppList({ body: dto });
  return res.data.items.map(toPortalApp);
}

/**
 * 获取消息所属项目
 * @returns push config
 */
export async function getPortalPushConfig(): Promise<PortalPushConfig | null> {
  try {
    const res = await portal.getPortalPushConfig();
    return toPortalPushConfig(res.data);
  } catch {
    return null;
  }
}

/**
 * 修改消息所属项目
 * @returns push config
 */
export async function upsertPortalPushConfig(dto: UpsertPortalPushConfigDto) {
  const res = await portal.upsertPortalPushConfig({ body: dto });
  return toPortalPushConfig(res.data);
}
