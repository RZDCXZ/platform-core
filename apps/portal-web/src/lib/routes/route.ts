import { permissions } from "./permission";
// @ts-ignore express 引用 0.1.7 版本
import pathToRegexp from "path-to-regexp";

export const routes = {
  home: {
    index: {
      path: "/",
    },
  },
  pages: {
    auth: {
      login: "/auth/login",
      register: "/auth/register",
      forgotPassword: "/auth/forgot-password",
      resetPassword: "/auth/reset-password",
    },
    dashboard: {
      path: "/dashboard",
    },
  },
  apps: {
    personal: {
      index: {
        path: "/personal/profile",
      },
      profile: {
        index: {
          path: "/personal/profile",
        },
        edit: {
          path: "/personal/profile/edit",
        },
      },
      password: {
        index: {
          path: "/personal/password",
        },
      },
    },
    portalWebsiteConfig: {
      index: {
        path: "/portal-website-config/base-info",
      },
      baseInfo: {
        index: {
          path: "/portal-website-config/base-info",
          permission: permissions.portalWebsiteConfig.view,
        },
        edit: {
          path: "/portal-website-config/base-info/edit",
          permission: permissions.portalWebsiteConfig.edit,
        },
      },
      menu: {
        index: {
          path: "/portal-website-config/menu",
          permission: permissions.portalWebsiteConfig.view,
        },
        edit: {
          path: "/portal-website-config/menu/edit",
          permission: permissions.portalWebsiteConfig.edit,
        },
      },
      ad: {
        index: {
          path: "/portal-website-config/ad",
          permission: permissions.portalWebsiteConfig.view,
        },
        edit: {
          path: "/portal-website-config/ad/edit",
          permission: permissions.portalWebsiteConfig.edit,
        },
      },
      app: {
        index: {
          path: "/portal-website-config/app",
          permission: permissions.portalWebsiteConfig.view,
        },
        edit: {
          path: "/portal-website-config/app/edit",
          permission: permissions.portalWebsiteConfig.edit,
        },
      },
    },
    partner: {
      index: {
        path: "/partners",
        permission: permissions.partner.view,
      },
      show: {
        path: (id: string) => `/partners/${id}`,
        permission: permissions.partner.view,
      },
      create: {
        path: "/partners/create",
        permission: permissions.partner.create,
      },
      edit: {
        path: (id: string) => `/partners/${id}/edit`,
        permission: permissions.partner.edit,
      },
    },
    partnerProfile: {
      index: {
        path: "/partner-profile/info",
        permission: permissions.partnerProfile.view,
      },
      info: {
        path: "/partner-profile/info",
        permission: permissions.partnerProfile.view,
      },
      user: {
        show: {
          path: (id: string) => `/partner-profile/user-mgt/users/${id}`,
          permission: permissions.partnerProfile.view,
        },
        create: {
          path: "/partner-profile/user-mgt/users/create",
          permission: permissions.partnerProfile.create,
        },
        edit: {
          path: (id: string) => `/partner-profile/user-mgt/users/${id}/edit`,
          permission: permissions.partnerProfile.edit,
        },
        view: {
          path: "/partner-profile/user-mgt",
          permission: permissions.partnerProfile.view,
        },
      },
      namespace: {
        show: {
          path: (id: string) => `/partner-profile/user-mgt/namespaces/${id}`,
          permission: permissions.partnerProfile.view,
        },
        create: {
          path: "/partner-profile/user-mgt/namespaces/create",
          permission: permissions.partnerProfile.create,
        },
        edit: {
          path: (id: string) =>
            `/partner-profile/user-mgt/namespaces/${id}/edit`,
          permission: permissions.partnerProfile.edit,
        },
      },
      wdt: {
        warehouse: {
          index: {
            path: "/partner-profile/wdt/warehouse",
            permission: permissions.wdt.view,
          },
          edit: {
            path: "/partner-profile/wdt/warehouse/edit",
            permission: permissions.wdt.edit,
          },
        },
        store: {
          index: {
            path: "/partner-profile/wdt/store",
            permission: permissions.wdt.view,
          },
          edit: {
            path: "/partner-profile/wdt/store/edit",
            permission: permissions.wdt.edit,
          },
        },
      },
    },
    resource: {
      index: {
        path: "/resources",
        permission: permissions.resource.view,
      },
      create: {
        path: "/resources/create",
        permission: permissions.resource.create,
      },
      show: {
        path: (id: string) => `/resources/${id}`,
        permission: permissions.resource.view,
      },
      edit: {
        path: (id: string) => `/resources/${id}/edit`,
        permission: permissions.resource.edit,
      },
    },
    resourceLabels: {
      index: {
        path: "/resources/labels",
        permission: permissions.resourceLabels.view,
      },
      show: {
        path: (id: string) => `/resources/labels/${id}`,
        permission: permissions.resourceLabels.view,
      },
      create: {
        path: "/resources/labels/create",
        permission: permissions.resourceLabels.create,
      },
      edit: {
        path: (id: string) => `/resources/labels/${id}/edit`,
        permission: permissions.resourceLabels.edit,
      },
      bulkCreateResource: {
        path: (id: string) => `/resources/labels/${id}/bulk-create-resource`,
        permission: permissions.resource.create,
      },
    },
    stock: {
      index: {
        path: "/stock/stats",
        permission: permissions.stock.view,
      },
      stats: {
        path: "/stock/stats",
        permission: permissions.stock.view,
      },
      items: {
        path: "/stock/items",
        permission: permissions.stock.view,
      },
      reseller: {
        index: {
          path: "/stock/reseller",
          permission: permissions.reseller.view,
        },
        create: {
          path: "/stock/reseller/create",
          permission: permissions.reseller.create,
        },
        show: {
          path: (id: string) => `/stock/reseller/${id}`,
          permission: permissions.reseller.view,
        },
        edit: {
          path: (id: string) => `/stock/reseller/${id}/edit`,
          permission: permissions.reseller.edit,
        },
      },
      erpSync: {
        index: {
          path: "/stock/erp-sync",
          permission: permissions.erpSync.view,
        },
        create: {
          path: "/stock/erp-sync",
          permission: permissions.erpSync.create,
        },
      },
    },
    snLookup: {
      index: {
        path: "/sn-lookup/sn",
        permission: permissions.sn.view,
      },
      sn: {
        index: {
          path: "/sn-lookup/sn",
          permission: permissions.sn.view,
        },
        baseInfo: {
          path: (sn: string) => `/sn-lookup/sn/${sn}/base-info`,
          permission: permissions.sn.view,
        },
        log: {
          path: (sn: string) => `/sn-lookup/sn/${sn}/log`,
          permission: permissions.sn.view,
        },
      },
      order: {
        index: {
          path: "/sn-lookup/order",
          permission: permissions.sn.view,
        },
        snList: {
          path: (order: string) => `/sn-lookup/order/${order}`,
          permission: permissions.sn.view,
        },
        sn: {
          baseInfo: {
            path: (order: string, sn: string) =>
              `/sn-lookup/order/${order}/sn/${sn}/base-info`,
            permission: permissions.sn.view,
          },
          log: {
            path: (order: string, sn: string) =>
              `/sn-lookup/order/${order}/sn/${sn}/log`,
            permission: permissions.sn.view,
          },
        },
      },
    },
    dcpam: {
      index: {
        path: "/dcpam/partners",
        permission: permissions.dcpam.view,
      },
      partner: {
        show: {
          path: "/dcpam/partners",
          permission: permissions.dcpam.view,
        },
        character: {
          view: {
            path: (partrner: string): string =>
              `/dcpam/partners/${partrner}/characters`,
            permission: permissions.dcpam.view,
          },
        },
      },
    },
    dcps: {
      index: {
        path: "/dcps/series",
        permission: permissions.dcps.view,
      },
      series: {
        show: {
          path: "/dcps/series",
          permission: permissions.dcps.view,
        },
        character: {
          view: {
            path: (series: string): string =>
              `/dcps/series/${series}/characters`,
            permission: permissions.dcps.view,
          },
        },
      },
    },
    dce: {
      index: {
        path: "/dce/character/base-info",
        permission: permissions.dce.view,
      },
      chatTopicIndex: {
        path: "/dce/chat-topic/base-info",
        permission: permissions.dce.view,
      },
      character: {
        index: {
          path: "/dce/character",
        },
        show: {
          path: (type: string) => `/dce/character/${type}`,
          permission: permissions.dce.view,
        },
        edit: {
          path: (type: string) => `/dce/character/${type}/edit`,
          permission: permissions.dce.edit,
        },
      },
      voice: {
        index: {
          path: "/dce/voice",
          permission: permissions.dce.view,
        },
        edit: {
          path: "/dce/voice/edit",
          permission: permissions.dce.edit,
        },
      },
      chatTopic: {
        index: {
          path: "/dce/chat-topic",
        },
        show: {
          path: (type: string) => `/dce/chat-topic/${type}`,
          permission: permissions.dce.view,
        },
        edit: {
          path: (type: string) => `/dce/chat-topic/${type}/edit`,
          permission: permissions.dce.edit,
        },
      },
    },
    cdcc: {
      index: {
        path: "/cdcc/character",
        permission: permissions.cdcc.view,
      },
      chatTopics: {
        show: {
          path: "/cdcc/character",
          permission: permissions.cdcc.view,
        },
        character: {
          view: {
            path: (chatTopics: string): string =>
              `/cdcc/character/${chatTopics}/chat-topics`,
            permission: permissions.cdcc.view,
          },
        },
      },
    },
  },
};

// 用来查找页面权限的函数
export const findPermissionForPath = (pathName: string): string[] | null => {
  // 递归查找路径并返回权限
  const findInRoutes = (routeObject: any): string[] | null => {
    for (const key in routeObject) {
      const route = routeObject[key];

      // 路径是一个字符串
      if (typeof route === "object" && route.path) {
        // 如果是直接的路径匹配
        if (route.path === pathName) {
          return route.permission || null;
        }

        // 如果路径是函数，尝试用正则匹配
        if (typeof route.path === "function") {
          const dynamicPath = route.path(":id");
          // 使用 path-to-regexp 将路径模板转为正则表达式
          const pathRegex = pathToRegexp(dynamicPath);
          if (pathRegex.test(pathName)) {
            return route.permission || null;
          }
        }
      }

      // 如果有子路由，递归查找
      if (typeof route === "object") {
        const result = findInRoutes(route);
        if (result) return result;
      }
    }
    return null; // 没有找到权限
  };

  return findInRoutes(routes);
};
