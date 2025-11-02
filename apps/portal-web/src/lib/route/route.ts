// @ts-expect-error express 引用 0.1.7 版本
import pathToRegexp from "path-to-regexp";

import { permissions } from "./permission";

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
          permissions: [permissions.portalWebsiteConfig.view],
        },
        edit: {
          path: "/portal-website-config/base-info/edit",
          permissions: [permissions.portalWebsiteConfig.edit],
        },
      },
      menu: {
        index: {
          path: "/portal-website-config/menu",
          permissions: [permissions.portalWebsiteConfig.view],
        },
        edit: {
          path: "/portal-website-config/menu/edit",
          permissions: [permissions.portalWebsiteConfig.edit],
        },
      },
      ad: {
        index: {
          path: "/portal-website-config/ad",
          permissions: [permissions.portalWebsiteConfig.view],
        },
        edit: {
          path: "/portal-website-config/ad/edit",
          permissions: [permissions.portalWebsiteConfig.edit],
        },
      },
      app: {
        index: {
          path: "/portal-website-config/app",
          permissions: [permissions.portalWebsiteConfig.view],
        },
        edit: {
          path: "/portal-website-config/app/edit",
          permissions: [permissions.portalWebsiteConfig.edit],
        },
      },
      push: {
        index: {
          path: "/portal-website-config/push-config",
          permissions: [permissions.portalWebsiteConfig.view],
        },
        edit: {
          path: "/portal-website-config/push-config/edit",
          permissions: [permissions.portalWebsiteConfig.edit],
        },
      },
    },
    cdcc: {
      index: {
        path: "/cdcc/character",
        permissions: [permissions.cdcc.view],
      },
      chatTopics: {
        path: (characterId: string): string =>
          `/cdcc/character/${characterId}/chat-topics`,
        permissions: [permissions.cdcc.view],
      },
      voices: {
        path: (characterId: string): string =>
          `/cdcc/character/${characterId}/voices`,
        permissions: [permissions.cdcc.view],
      },
    },
    dce: {
      index: {
        path: "/dce/character",
        permissions: [permissions.dce.view],
      },
      character: {
        index: {
          path: "/dce/character",
          permissions: [permissions.dce.view],
        },
        techInfo: {
          path: "/dce/character/tech-info",
          permissions: [permissions.dce.view],
        },
        triggerInfo: {
          path: "/dce/character/trigger-info",
          permissions: [permissions.dce.view],
        },
        figurineInfo: {
          path: "/dce/character/figurine-info",
          permissions: [permissions.dce.view],
        },
        configInfo: {
          path: "/dce/character/config-info",
          permissions: [permissions.dce.view],
        },
      },
      voice: {
        index: {
          path: "/dce/voice",
          permissions: [permissions.dce.view],
        },
        edit: {
          path: "/dce/voice/edit",
          permissions: [permissions.dce.edit],
        },
      },
      chatTopic: {
        index: {
          path: "/dce/chat-topic",
          permissions: [permissions.dce.view],
        },
      },
      podcast: {
        index: {
          path: "/dce/podcast",
          permissions: [permissions.dce.view],
        },
      },
    },
    dsppm: {
      index: {
        path: "/dsppm/product",
        permission: [permissions.dsppm.view],
      },
    },
    dcpam: {
      index: {
        path: "/dcpam/partners",
        permission: [permissions.dcpam.view],
      },
      partner: {
        show: {
          path: "/dcpam/partners",
          permission: [permissions.dcpam.view],
        },
        character: {
          view: {
            path: (partrner: string): string =>
              `/dcpam/partners/${partrner}/characters`,
            permission: [permissions.dcpam.view],
          },
        },
        series: {
          view: {
            path: (partrner: string): string =>
              `/dcpam/partners/${partrner}/series`,
            permission: [permissions.dcpam.view],
          },
        },
      },
    },
    dcps: {
      index: {
        path: "/dcps/series",
        permission: [permissions.dcps.view],
      },
      series: {
        show: {
          path: "/dcps/series",
          permission: [permissions.dcps.view],
        },
        character: {
          view: {
            path: (series: string): string =>
              `/dcps/series/${series}/characters`,
            permission: [permissions.dcps.view],
          },
        },
      },
    },
    partnerProfile: {
      index: {
        path: "/partner-profile/info",
        permissions: [permissions.partnerProfile.view],
      },
      info: {
        path: "/partner-profile/info",
        permissions: [permissions.partnerProfile.view],
      },
      user: {
        show: {
          path: (id: string) => `/partner-profile/user-mgt/users/${id}`,
          permissions: [permissions.partnerProfile.view],
        },
        create: {
          path: "/partner-profile/user-mgt/users/create",
          permissions: [permissions.partnerProfile.create],
        },
        edit: {
          path: (id: string) => `/partner-profile/user-mgt/users/${id}/edit`,
          permissions: [permissions.partnerProfile.edit],
        },
        view: {
          path: "/partner-profile/user-mgt",
          permissions: [permissions.partnerProfile.view],
        },
      },
      namespace: {
        show: {
          path: (id: string) => `/partner-profile/user-mgt/namespaces/${id}`,
          permissions: [permissions.partnerProfile.view],
        },
        create: {
          path: "/partner-profile/user-mgt/namespaces/create",
          permissions: [permissions.partnerProfile.create],
        },
        edit: {
          path: (id: string) =>
            `/partner-profile/user-mgt/namespaces/${id}/edit`,
          permissions: [permissions.partnerProfile.edit],
        },
      },
    },
    partner: {
      index: {
        path: "/partners",
        permissions: [permissions.partner.view],
      },
      show: {
        path: (id: string) => `/partners/${id}`,
        permissions: [permissions.partner.view],
      },
      create: {
        path: "/partners/create",
        permissions: [permissions.partner.create],
      },
      edit: {
        path: (id: string) => `/partners/${id}/edit`,
        permissions: [permissions.partner.edit],
      },
    },
    resource: {
      index: {
        path: "/resources",
        permissions: [permissions.resource.view],
      },
      byLabel: {
        path: (labelId: string) => `/resources/by-label/${labelId}`,
        permissions: [permissions.resource.view],
      },
      show: {
        path: (id: string) => `/resources/${id}`,
        permissions: [permissions.resource.view],
      },
      edit: {
        path: (id: string) => `/resources/${id}/edit`,
        permissions: [permissions.resource.edit],
      },
      bulkCreateResource: {
        path: "/resources/bulk-create-resource",
        permissions: [permissions.resource.create],
      },
    },
    resourceLabels: {
      index: {
        path: "/resources/labels",
        permissions: [permissions.resourceLabels.view],
      },
      show: {
        path: (id: string) => `/resources/labels/${id}`,
        permissions: [permissions.resourceLabels.view],
      },
      create: {
        path: "/resources/labels/create",
        permissions: [permissions.resourceLabels.create],
      },
      edit: {
        path: (id: string) => `/resources/labels/${id}/edit`,
        permissions: [permissions.resourceLabels.edit],
      },
      bulkCreateResource: {
        path: (id: string) => `/resources/by-label/${id}/bulk-create-resource`,
        permissions: [permissions.resource.create],
      },
    },
    stock: {
      index: {
        path: "/stock/stats",
        permissions: [permissions.stock.view],
      },
      stats: {
        path: "/stock/stats",
        permissions: [permissions.stock.view],
      },
      items: {
        path: "/stock/items",
        permissions: [permissions.stock.view],
      },
      reseller: {
        index: {
          path: "/stock/reseller",
          permissions: [permissions.reseller.view],
        },
        show: {
          path: (id: string) => `/stock/reseller/${id}`,
          permissions: [permissions.reseller.view],
        },
      },
      wdt: {
        warehouse: {
          index: {
            path: "/stock/wdt/warehouse",
            permissions: [permissions.wdt.view],
          },
        },
        store: {
          index: {
            path: "/stock/wdt/store",
            permissions: [permissions.wdt.view],
          },
        },
      },
      erpSync: {
        index: {
          path: "/stock/erp-sync",
          permissions: [permissions.erpSync.view],
        },
        create: {
          path: "/stock/erp-sync",
          permissions: [permissions.erpSync.create],
        },
      },
    },
    snLookup: {
      index: {
        path: "/sn-lookup/sn",
        permissions: [permissions.sn.view],
      },
      sn: {
        index: {
          path: "/sn-lookup/sn",
          permissions: [permissions.sn.view],
        },
        baseInfo: {
          path: (sn: string) => `/sn-lookup/sn/${sn}/base-info`,
          permissions: [permissions.sn.view],
        },
        log: {
          path: (sn: string) => `/sn-lookup/sn/${sn}/log`,
          permissions: [permissions.sn.view],
        },
      },
      order: {
        index: {
          path: "/sn-lookup/order",
          permissions: [permissions.sn.view],
        },
        snList: {
          path: (order: string) => `/sn-lookup/order/${order}`,
          permissions: [permissions.sn.view],
        },
        sn: {
          baseInfo: {
            path: (order: string, sn: string) =>
              `/sn-lookup/order/${order}/sn/${sn}/base-info`,
            permissions: [permissions.sn.view],
          },
          log: {
            path: (order: string, sn: string) =>
              `/sn-lookup/order/${order}/sn/${sn}/log`,
            permissions: [permissions.sn.view],
          },
        },
      },
      deviceGiftCard: {
        index: {
          path: "/sn-lookup/device-gift-card",
          permissions: [permissions.sn.view],
        },
        baseInfo: {
          path: (code: string) => `/sn-lookup/device-gift-card/${code}`,
          permissions: [permissions.sn.view],
        },
      },
      account: {
        index: {
          path: "/sn-lookup/account",
          permissions: [permissions.sn.viewAccount],
        },
        baseInfo: {
          path: (account: string) => `/sn-lookup/account/${account}/base-info`,
          permissions: [permissions.sn.viewAccount],
        },
        log: {
          path: (account: string) => `/sn-lookup/account/${account}/log`,
          permissions: [permissions.sn.viewAccount],
        },
      },
      figurineCard: {
        index: {
          path: "/sn-lookup/figurine-card",
          permissions: [permissions.sn.view],
        },
        baseInfo: {
          path: (code: string) => `/sn-lookup/figurine-card/${code}`,
          permissions: [permissions.sn.view],
        },
      },
    },
    // 数字内容评审
    dca: {
      index: {
        // 全部评审
        path: "/dca/all",
        permissions: [permissions.dca.view],
      },
      pendingReview: {
        index: {
          path: "/dca/pending-review",
          permissions: [permissions.dca.view],
        },
      },
    },
    // 设备入网管理
    dlm: {
      index: {
        path: "/dlm/license",
        permissions: [permissions.dlm.license.view],
      },
      license: {
        index: {
          path: "/dlm/license",
          permissions: [permissions.dlm.license.view],
        },
      },
      production: {
        index: {
          path: "/dlm/production",
          permissions: [permissions.dlm.production.view],
        },
      },
    },
    // 资源访问策略配置
    rpc: {
      index: {
        path: "/rpc/resource-policy",
        permissions: [permissions.rpc.resourcePolicy.view],
      },
      resourcePolicy: {
        index: {
          path: "/rpc/resource-policy",
          permissions: [permissions.rpc.resourcePolicy.view],
        },
      },
    },
    // 访问策略配置
    apc: {
      index: {
        path: "/apc/access-policy",
        permissions: [permissions.apc.accessPolicy.view],
      },
      accessPolicy: {
        index: {
          path: "/apc/access-policy",
          permissions: [permissions.apc.accessPolicy.view],
        },
      },
    },
    // 消息与推送管理
    mpm: {
      index: {
        path: "/mpm/message",
        permissions: [permissions.mpm.message.view],
      },
      message: {
        index: {
          path: "/mpm/message",
          permissions: [permissions.mpm.message.view],
        },
        create: {
          path: "/mpm/message/create",
          permissions: [permissions.mpm.message.create],
        },
        edit: {
          path: (id: string) => `/mpm/message/${id}/edit`,
          permissions: [permissions.mpm.message.edit],
        },
        appPushEdit: {
          path: (id: string) => `/mpm/message/${id}/edit/app-push`,
          permissions: [permissions.mpm.message.edit],
        },
        insiteEdit: {
          path: (id: string) => `/mpm/message/${id}/edit/insite`,
          permissions: [permissions.mpm.message.edit],
        },
        delete: {
          path: (id: string) => `/mpm/message/${id}/delete`,
          permissions: [permissions.mpm.message.delete],
        },
        appPushDetail: {
          path: (id: string) => `/mpm/message/${id}/view/app-push`,
          permissions: [permissions.mpm.message.view],
        },
        insiteDetail: {
          path: (id: string) => `/mpm/message/${id}/view/insite`,
          permissions: [permissions.mpm.message.view],
        },
      },
      deliveryRecord: {
        index: {
          path: "/mpm/delivery-record",
          permissions: [permissions.mpm.deliveryRecord.view],
        },
        detail: {
          path: (id: string) => `/mpm/delivery-record/${id}`,
          permissions: [permissions.mpm.deliveryRecord.view],
        },
      },
    },
    // 官网配置
    owc: {
      index: {
        path: "/owc/home",
        permissions: [permissions.owc.home.view],
      },
      home: {
        path: "/owc/home",
        permissions: [permissions.owc.home.view],
      },
      bubblepal: {
        path: "/owc/bubblepal",
        permissions: [permissions.owc.bubblepal.view],
      },
      cocomate: {
        path: "/owc/cocomate",
        permissions: [permissions.owc.cocomate.view],
      },
      application: {
        path: "/owc/application",
        permissions: [permissions.owc.application.view],
      },
      aboutUs: {
        path: "/owc/about-us",
        permissions: [permissions.owc.aboutUs.view],
      },
      support: {
        path: "/owc/support",
        permissions: [permissions.owc.support.view],
      },
      shop: {
        path: "/owc/shop",
        permissions: [permissions.owc.shop.view],
      },
      policy: {
        path: "/owc/policy",
        permissions: [permissions.owc.policy.view],
      },
      document: {
        path: "/owc/document",
        permissions: [permissions.owc.document.view],
      },
      leads: {
        path: "/owc/leads",
        permissions: [permissions.owc.leads.view],
      },
    },
    // 曲库
    mm: {
      index: {
        path: "/mm/audio-track",
        permissions: [permissions.mm.audioTrack.view],
      },
      audioTrack: {
        index: {
          path: "/mm/audio-track",
          permissions: [permissions.mm.audioTrack.view],
        },
        bulkUpload: {
          path: "/mm/audio-track/bulk-upload",
          permissions: [permissions.mm.audioTrack.create],
        },
      },
    },
    // 角色活跃度看板
    cpb: {
      index: {
        path: "/cpb/overview",
        permissions: [permissions.cpb.overview.view],
      },
      overview: {
        path: "/cpb/overview",
        permissions: [permissions.cpb.overview.view],
      },
    },
    // BOM 管理
    bm: {
      index: {
        path: "/bm/material",
        permissions: [permissions.bm.material.view],
      },
      material: {
        path: "/bm/material",
        permissions: [permissions.bm.material.view],
      },
      materialArchived: {
        path: "/bm/material-archived",
        permissions: [permissions.bm.materialArchived.view],
      },
    },
    // 用户反馈
    cf: {
      index: {
        path: "/cf",
        permissions: [permissions.cf.appWishList.view, permissions.cf.abuseReport.view],
      },
      appWishList: {
        path: "/cf/app-wish-list",
        permissions: [permissions.cf.appWishList.view],
      },
      abuseReport: {
        path: "/cf/abuse-report",
        permissions: [permissions.cf.abuseReport.view],
      }
    },
    // 兑换卡管理
    rcm: {
      index: {
        path: "/rcm",
        permissions: [
          permissions.rcm.campaign.view,
          permissions.rcm.deviceGiftCard.view,
          permissions.rcm.dgcGenRecord.view,
          permissions.rcm.figurineCard.view,
          permissions.rcm.figurineCardGenRecord.view
        ],
      },
      campaign: {
        path: "/rcm/campaign",
        permissions: [permissions.rcm.campaign.view],
      },
      deviceGiftCard: {
        path: "/rcm/device-gift-card",
        permissions: [permissions.rcm.deviceGiftCard.view],
      },
      dgcGenRecord: {
        path: "/rcm/dgc-gen-record",
        permissions: [permissions.rcm.dgcGenRecord.view],
      },
      figurineCard: {
        path: "/rcm/figurine-card",
        permissions: [permissions.rcm.figurineCard.view],
      },
      figurineCardGenRecord: {
        path: "/rcm/figurine-card-gen-record",
        permissions: [permissions.rcm.figurineCardGenRecord.view],
      },
    },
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
