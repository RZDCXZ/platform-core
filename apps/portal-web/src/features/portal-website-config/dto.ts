import type {
  PortalAd as BasePortalAd,
  PortalBaseInfo as BasePortalBaseInfo,
  PortalMenu as BasePortalMenu,
  PortalMenuItem as BasePortalMenuItem,
  PortalApp as BasePortalApp,
} from '@haivivi/portal-sdk-ts-fetch';

import type {
  PortalAd,
  PortalApp,
  PortalBaseInfo,
  PortalMenu,
  PortalMenuItem,
} from './types';

/**
 * 转换 portal base info
 * @param info - 后端 base info
 * @returns 前端 base info
 */
export function toPortalBaseInfo(info: BasePortalBaseInfo): PortalBaseInfo {
  return {
    logo: info.logo,
    contactNum: info.contactNum,
    welcomeMessage: info.welcomeMessage,
    id: info.id,
    createAt: info.createAt,
    updateAt: info.updateAt,
  };
}

/**
 * 转换 portal menu item
 * @param menu - 后端 menu item
 * @returns 前端 menu tem
 */
export function toPortalMenuItem(item: BasePortalMenuItem): PortalMenuItem {
  return {
    title: item.title,
    url: item.url,
    children: item.children?.map(toPortalMenuItem),
  };
}

/**
 * 转换 portal menu
 * @param menu - 后端 menu
 * @returns 前端 menu
 */
export function toPortalMenu(menu: BasePortalMenu): PortalMenu {
  return {
    items: menu.items.map(toPortalMenuItem),
    id: menu.id,
    createAt: menu.createAt,
    updateAt: menu.updateAt,
  };
}

/**
 * 转换 portal ad
 * @param menu - 后端 ad
 * @returns 前端 ad
 */
export function toPortalAd(ad: BasePortalAd): PortalAd {
  return {
    images: ad.images,
    id: ad.id,
    createAt: ad.createAt,
    updateAt: ad.updateAt,
  };
}

/**
 * 转换 portal app
 * @param app - 后端 app
 * @returns 前端 app
 */
export function toPortalApp(app: BasePortalApp): PortalApp {
  return {
    icon: app.icon,
    name: app.name,
    notes: app.notes,
    appId: app.appId,
    runParams: app.runParams,
    appPermId: app.appPermId,
    showInList: app.showInList,
  };
}
