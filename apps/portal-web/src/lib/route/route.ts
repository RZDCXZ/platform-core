// @ts-expect-error express 引用 0.1.7 版本
import pathToRegexp from "path-to-regexp";

// 引入各个模块的路由配置
import { achRoutes } from "./modules/ach";
import { aiotRoutes } from "./modules/aiot";
import { apcRoutes } from "./modules/apc";
import { homeRoutes, pagesRoutes, personalRoutes } from "./modules/base";
import { bmRoutes } from "./modules/bm";
import { cdccRoutes } from "./modules/cdcc";
import { cfRoutes } from "./modules/cf";
import { cpbRoutes } from "./modules/cpb";
import { dcaRoutes } from "./modules/dca";
import { dceRoutes } from "./modules/dce";
import { dcpamRoutes } from "./modules/dcpam";
import { dcpsRoutes } from "./modules/dcps";
import { dlmRoutes } from "./modules/dlm";
import { dsppmRoutes } from "./modules/dsppm";
import { erpSyncRoutes } from "./modules/erp-sync";
import { fmRoutes } from "./modules/fm";
import { mmRoutes } from "./modules/mm";
import { mpmRoutes } from "./modules/mpm";
import { owcRoutes } from "./modules/owc";
import { partnerRoutes } from "./modules/partner";
import { partnerProfileRoutes } from "./modules/partner-profile";
import { portalWebsiteConfigRoutes } from "./modules/portal-website-config";
import { rcmRoutes } from "./modules/rcm";
import { resellerRoutes } from "./modules/reseller";
import { resourceLabelsRoutes, resourceRoutes } from "./modules/resource";
import { rpcRoutes } from "./modules/rpc";
import { snLookupRoutes } from "./modules/sn-lookup";
import { stockRoutes } from "./modules/stock";
import { umRoutes } from "./modules/um";
import { wdtRoutes } from "./modules/wdt";

export const routes = {
  home: homeRoutes,
  pages: pagesRoutes,
  apps: {
    personal: personalRoutes,
    portalWebsiteConfig: portalWebsiteConfigRoutes,
    cdcc: cdccRoutes,
    dce: dceRoutes,
    dsppm: dsppmRoutes,
    dcpam: dcpamRoutes,
    dcps: dcpsRoutes,
    partner: partnerRoutes,
    partnerProfile: partnerProfileRoutes,
    resource: resourceRoutes,
    resourceLabels: resourceLabelsRoutes,
    stock: {
      ...stockRoutes,
      erpSync: erpSyncRoutes,
      reseller: resellerRoutes,
      wdt: wdtRoutes,
    },
    snLookup: snLookupRoutes,
    dca: dcaRoutes,
    dlm: dlmRoutes,
    rpc: rpcRoutes,
    apc: apcRoutes,
    mpm: mpmRoutes,
    owc: owcRoutes,
    mm: mmRoutes,
    cpb: cpbRoutes,
    bm: bmRoutes,
    cf: cfRoutes,
    rcm: rcmRoutes,
    aiot: aiotRoutes,
    um: umRoutes,
    ach: achRoutes,
    fm: fmRoutes,
  },
};

// 用来查找页面权限的函数
export const findPermissionForPath = (pathName: string): string[] | null => {
  // 收集所有匹配的路由，然后按优先级排序
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- 这里的类型不固定
  const matches: { route: any; specificity: number }[] = [];

  // 递归查找路径并返回权限
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- 这里的类型不固定
  const findInRoutes = (routeObject: any): void => {
    for (const key in routeObject) {
      const route = routeObject[key];

      // 路径是一个字符串
      if (typeof route === "object" && route.path) {
        // 如果是直接的路径匹配（精确匹配，优先级最高）
        if (route.path === pathName) {
          matches.push({ route, specificity: 1000 });
        }
        // 如果路径是函数，尝试用正则匹配
        else if (typeof route.path === "function") {
          const dynamicPath = route.path(":id");
          // 使用 path-to-regexp 将路径模板转为正则表达式
          const pathRegex = pathToRegexp(dynamicPath);
          if (pathRegex.test(pathName)) {
            // 计算特异性：路径段数越多，特异性越高
            const specificity = dynamicPath.split("/").length;
            matches.push({ route, specificity });
          }
        }
      }

      // 如果有子路由，递归查找
      if (typeof route === "object") {
        findInRoutes(route);
      }
    }
  };

  findInRoutes(routes);

  // 按特异性排序，返回最具体的匹配
  if (matches.length > 0) {
    matches.sort((a, b) => b.specificity - a.specificity);
    const bestMatch = matches[0];
    return bestMatch.route.permissions ? bestMatch.route.permissions : null;
  }

  return null; // 没有找到权限
};
