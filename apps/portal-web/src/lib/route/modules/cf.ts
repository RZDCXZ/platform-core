// 用户反馈模块

export const cfPermissions = {
  appWishList: {
    view: "cf:appWishList:view",
  },
  abuseReport: {
    view: "cf:abuseReport:view",
  },
};

export const cfPermissionRoles = {
  [cfPermissions.appWishList.view]: [
    "pt:hvv.cf:admin",
    "pt:hvv.cf:editor",
    "pt:hvv.cf:viewer",
  ],
  [cfPermissions.abuseReport.view]: [
    "pt:hvv.cf:admin",
    "pt:hvv.cf:editor",
    "pt:hvv.cf:viewer",
  ],
};

export const cfRoutes = {
  index: {
    path: "/cf",
    permissions: [
      cfPermissions.appWishList.view,
      cfPermissions.abuseReport.view,
    ],
  },
  appWishList: {
    path: "/cf/app-wish-list",
    permissions: [cfPermissions.appWishList.view],
  },
  abuseReport: {
    path: "/cf/abuse-report",
    permissions: [cfPermissions.abuseReport.view],
  },
};
