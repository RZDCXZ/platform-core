// DCPAM 企业访问权限管理模块

export const dcpamPermissions = {
  view: "dcpam:view",
  edit: "dcpam:edit",
  delete: "dcpam:delete",
  deviceSeries: {
    view: "dcpam:deviceSeries:view",
    create: "dcpam:deviceSeries:create",
    edit: "dcpam:deviceSeries:edit",
    delete: "dcpam:deviceSeries:delete",
  },
};

export const dcpamPermissionRoles = {
  [dcpamPermissions.view]: [
    "pt:hvv.dcpam:admin",
    "pt:hvv.dcpam:editor",
    "pt:hvv.dcpam:viewer",
  ],
  [dcpamPermissions.edit]: ["pt:hvv.dcpam:admin", "pt:hvv.dcpam:editor"],
  [dcpamPermissions.delete]: ["pt:hvv.dcpam:admin"],
  [dcpamPermissions.deviceSeries.view]: [
    "pt:hvv.dcpam:admin",
    "pt:hvv.dcpam:editor",
    "pt:hvv.dcpam:viewer",
  ],
  [dcpamPermissions.deviceSeries.create]: ["pt:hvv.dcpam:admin"],
  [dcpamPermissions.deviceSeries.edit]: [
    "pt:hvv.dcpam:admin",
    "pt:hvv.dcpam:editor",
  ],
  [dcpamPermissions.deviceSeries.delete]: ["pt:hvv.dcpam:admin"],
};

export const dcpamRoutes = {
  index: {
    path: "/dcpam/partners",
    permission: [dcpamPermissions.view],
  },
  partner: {
    show: {
      path: "/dcpam/partners",
      permission: [dcpamPermissions.view],
    },
    character: {
      view: {
        path: (partrner: string): string =>
          `/dcpam/partners/${partrner}/characters`,
        permission: [dcpamPermissions.view],
      },
    },
    series: {
      view: {
        path: (partrner: string): string =>
          `/dcpam/partners/${partrner}/series`,
        permission: [dcpamPermissions.view],
      },
    },
  },
  deviceSeries: {
    index: {
      path: "/dcpam/device-series",
      permissions: [dcpamPermissions.deviceSeries.view],
    },
  },
};
