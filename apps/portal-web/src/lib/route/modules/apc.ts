// 访问策略配置模块

export const apcPermissions = {
  accessPolicy: {
    view: "apc:accessPolicy:view",
    create: "apc:accessPolicy:create",
    edit: "apc:accessPolicy:edit",
    delete: "apc:accessPolicy:delete",
    sync: "apc:accessPolicy:sync",
  },
};

export const apcPermissionRoles = {
  [apcPermissions.accessPolicy.view]: [
    "pt:hvv.apc:admin",
    "pt:hvv.apc:editor",
    "pt:hvv.apc:viewer",
  ],
  [apcPermissions.accessPolicy.create]: ["pt:hvv.apc:admin"],
  [apcPermissions.accessPolicy.edit]: ["pt:hvv.apc:admin"],
  [apcPermissions.accessPolicy.delete]: ["pt:hvv.apc:admin"],
  [apcPermissions.accessPolicy.sync]: ["pt:hvv.apc:admin", "pt:hvv.apc:editor"],
};

export const apcRoutes = {
  index: {
    path: "/apc/access-policy",
    permissions: [apcPermissions.accessPolicy.view],
  },
  accessPolicy: {
    index: {
      path: "/apc/access-policy",
      permissions: [apcPermissions.accessPolicy.view],
    },
  },
};
