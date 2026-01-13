// SN查询模块

export const snPermissions = {
  view: "sl:viewer",
  viewAccount: "sl:admin",
};

export const snPermissionRoles = {
  [snPermissions.view]: [
    "pt:hvv.sl:admin",
    "pt:hvv.sl:editor",
    "pt:hvv.sl:viewer",
    "pt:hvv.sl:cs",
  ],
  [snPermissions.viewAccount]: ["pt:hvv.sl:admin"],
};

export const snLookupRoutes = {
  index: {
    path: "/sn-lookup/sn",
    permissions: [snPermissions.view],
  },
  sn: {
    index: {
      path: "/sn-lookup/sn",
      permissions: [snPermissions.view],
    },
    baseInfo: {
      path: (sn: string) => `/sn-lookup/sn/${sn}/base-info`,
      permissions: [snPermissions.view],
    },
    checkin: {
      path: (sn: string) => `/sn-lookup/sn/${sn}/checkin`,
      permissions: [snPermissions.view],
    },
    log: {
      path: (sn: string) => `/sn-lookup/sn/${sn}/log`,
      permissions: [snPermissions.view],
    },
  },
  order: {
    index: {
      path: "/sn-lookup/order",
      permissions: [snPermissions.view],
    },
    snList: {
      path: (order: string) => `/sn-lookup/order/${order}`,
      permissions: [snPermissions.view],
    },
    sn: {
      baseInfo: {
        path: (order: string, sn: string) =>
          `/sn-lookup/order/${order}/sn/${sn}/base-info`,
        permissions: [snPermissions.view],
      },
      log: {
        path: (order: string, sn: string) =>
          `/sn-lookup/order/${order}/sn/${sn}/log`,
        permissions: [snPermissions.view],
      },
    },
  },
  deviceGiftCard: {
    index: {
      path: "/sn-lookup/device-gift-card",
      permissions: [snPermissions.view],
    },
    baseInfo: {
      path: (code: string) => `/sn-lookup/device-gift-card/${code}`,
      permissions: [snPermissions.view],
    },
  },
  account: {
    index: {
      path: "/sn-lookup/account",
      permissions: [snPermissions.viewAccount],
    },
    baseInfo: {
      path: (account: string) => `/sn-lookup/account/${account}/base-info`,
      permissions: [snPermissions.viewAccount],
    },
    checkin: {
      path: (account: string) => `/sn-lookup/account/${account}/checkin`,
      permissions: [snPermissions.viewAccount],
    },
    achievements: {
      path: (account: string) => `/sn-lookup/account/${account}/achievements`,
      permissions: [snPermissions.viewAccount],
    },
    log: {
      path: (account: string) => `/sn-lookup/account/${account}/log`,
      permissions: [snPermissions.viewAccount],
    },
  },
  figurineCard: {
    index: {
      path: "/sn-lookup/figurine-card",
      permissions: [snPermissions.view],
    },
    baseInfo: {
      path: (code: string) => `/sn-lookup/figurine-card/${code}`,
      permissions: [snPermissions.view],
    },
  },
};
