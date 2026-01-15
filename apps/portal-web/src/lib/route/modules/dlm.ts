// 设备入网管理模块

export const dlmPermissions = {
  license: {
    view: "dlm:license:view",
    create: "dlm:license:create",
    delete: "dlm:license:delete",
    download: "dlm:license:download",
    update: "dlm:license:update",
  },
  production: {
    view: "dlm:production:view",
    create: "dlm:production:create",
    download: "dlm:production:download",
  },
  deviceMfr: {
    view: "dlm:deviceMfr:view",
    create: "dlm:deviceMfr:create",
    edit: "dlm:deviceMfr:edit",
  },
};

export const dlmPermissionRoles = {
  [dlmPermissions.license.view]: [
    "pt:hvv.dlm:admin",
    "pt:hvv.dlm:editor",
    "pt:hvv.dlm:viewer",
  ],
  [dlmPermissions.license.create]: ["pt:hvv.dlm:admin"],
  [dlmPermissions.license.delete]: ["pt:hvv.dlm:admin"],
  [dlmPermissions.license.download]: ["pt:hvv.dlm:admin", "pt:hvv.dlm:editor"],
  [dlmPermissions.license.update]: ["pt:hvv.dlm:admin", "pt:hvv.dlm:editor"],
  [dlmPermissions.production.view]: [
    "pt:hvv.dlm:admin",
    "pt:hvv.dlm:editor",
    "pt:hvv.dlm:viewer",
  ],
  [dlmPermissions.production.create]: ["pt:hvv.dlm:admin"],
  [dlmPermissions.production.download]: [
    "pt:hvv.dlm:admin",
    "pt:hvv.dlm:editor",
  ],
  [dlmPermissions.deviceMfr.view]: [
    "pt:hvv.dlm:admin",
    "pt:hvv.dlm:editor",
    "pt:hvv.dlm:viewer",
  ],
  [dlmPermissions.deviceMfr.create]: ["pt:hvv.dlm:admin"],
  [dlmPermissions.deviceMfr.edit]: ["pt:hvv.dlm:admin", "pt:hvv.dlm:editor"],
};

export const dlmRoutes = {
  index: {
    path: "/dlm/license",
    permissions: [dlmPermissions.license.view],
  },
  license: {
    index: {
      path: "/dlm/license",
      permissions: [dlmPermissions.license.view],
    },
  },
  production: {
    index: {
      path: "/dlm/production",
      permissions: [dlmPermissions.production.view],
    },
  },
  deviceMfr: {
    index: {
      path: "/dlm/device-mfr",
      permissions: [dlmPermissions.deviceMfr.view],
    },
  },
};
