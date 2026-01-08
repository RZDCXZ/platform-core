export const achPermissions = {
  config: {
    view: "ach:config:view",
    edit: "ach:config:edit",
    create: "ach:config:create",
    delete: "ach:config:delete",
  },
  type: {
    view: "ach:type:view",
    edit: "ach:type:edit",
    create: "ach:type:create",
    delete: "ach:type:delete",
  },
};

export const achPermissionRoles = {
  [achPermissions.config.view]: [
    "pt:hvv.ach:admin",
    "pt:hvv.ach:editor",
    "pt:hvv.ach:viewer",
  ],
  [achPermissions.config.edit]: ["pt:hvv.ach:admin", "pt:hvv.ach:editor"],
  [achPermissions.config.create]: ["pt:hvv.ach:admin"],
  [achPermissions.config.delete]: ["pt:hvv.ach:admin"],
  [achPermissions.type.view]: [
    "pt:hvv.ach:admin",
    "pt:hvv.ach:editor",
    "pt:hvv.ach:viewer",
  ],
  [achPermissions.type.edit]: ["pt:hvv.ach:admin", "pt:hvv.ach:editor"],
  [achPermissions.type.create]: ["pt:hvv.ach:admin"],
  [achPermissions.type.delete]: ["pt:hvv.ach:admin"],
};

export const achRoutes = {
  index: {
    path: "/ach/achievement-config",
    permissions: [achPermissions.config.view],
  },
  config: {
    path: "/ach/achievement-config",
    permissions: [achPermissions.config.view],
  },
  type: {
    path: "/ach/achievement-type",
    permissions: [achPermissions.type.view],
  },
};
