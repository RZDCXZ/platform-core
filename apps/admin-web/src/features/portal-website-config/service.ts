import { portalClient } from 'src/lib/sdk';

import { toPortalAd, toPortalApp, toPortalBaseInfo, toPortalMenu } from './dto';
import type {
  PortalAd,
  PortalApp,
  PortalBaseInfo,
  PortalMenu,
  UpsertPortalAdDto,
  UpsertPortalAppListDto,
  UpsertPortalBaseInfoDto,
  UpsertPortalMenuDto,
} from './types';

/**
 * 获取基本信息
 * @returns portal 基本信息
 */
export async function getPortalBaseInfo(): Promise<PortalBaseInfo> {
  const res = await portalClient.get({
    url: '/portal-settings/base-info',
  });
  return toPortalBaseInfo(res.data as PortalBaseInfo);
}

/**
 * 修改基本信息
 * @returns portal 基本信息
 */
export async function upsertPortalBaseInfo(dto: UpsertPortalBaseInfoDto): Promise<PortalBaseInfo> {
  const res = await portalClient.put({
    url: '/portal-settings/base-info',
    body: dto as unknown as Record<string, unknown>,
  });
  return toPortalBaseInfo(res.data as PortalBaseInfo);
}

/**
 * 获取菜单
 * @returns portal 菜单
 */
export async function getPortalMenu(): Promise<PortalMenu> {
  const res = await portalClient.get({
    url: '/portal-settings/menu',
  });
  return toPortalMenu(res.data as PortalMenu);
}

/**
 * 修改菜单
 * @returns portal 菜单
 */
export async function upsertPortalMenu(dto: UpsertPortalMenuDto): Promise<PortalMenu> {
  const res = await portalClient.put({
    url: '/portal-settings/menu',
    body: dto as unknown as Record<string, unknown>,
  });
  return toPortalMenu(res.data as PortalMenu);
}

/**
 * 获取广告图片
 * @returns portal 广告图片
 */
export async function getPortalAd(): Promise<PortalAd> {
  const res = await portalClient.get({
    url: '/portal-settings/ad',
  });
  return toPortalAd(res.data as PortalAd);
}

/**
 * 修改广告图片
 * @returns portal 广告图片
 */
export async function upsertPortalAd(dto: UpsertPortalAdDto): Promise<PortalAd> {
  const res = await portalClient.put({
    url: '/portal-settings/ad',
    body: dto as unknown as Record<string, unknown>,
  });
  return toPortalAd(res.data as PortalAd);
}

/**
 * 获取 app 列表
 * @returns portal app 列表
 */
export async function getPortalAppList(): Promise<PortalApp[]> {
  const res = await portalClient.get({
    url: '/portal-settings/app-list',
  });
  return (res.data as { items: PortalApp[] }).items.map(toPortalApp);
}

/**
 * 修改 app 列表
 * @returns portal app 列表
 */
export async function upsertPortalAppList(dto: UpsertPortalAppListDto): Promise<PortalApp[]> {
  const res = await portalClient.put({
    url: '/portal-settings/app-list',
    body: dto as unknown as Record<string, unknown>,
  });
  return (res.data as { items: PortalApp[] }).items.map(toPortalApp);
}
