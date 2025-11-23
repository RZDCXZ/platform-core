// 设备入网管理模块

export const dlmPermissions = {
  license: {
    view: "dlm:license:view",
    create: "dlm:license:create",
    delete: "dlm:license:delete",
    download: "dlm:license:download",
  },
  production: {
    view: "dlm:production:view",
    create: "dlm:production:create",
    download: "dlm:production:download",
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
};
