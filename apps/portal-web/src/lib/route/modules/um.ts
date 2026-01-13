// 虚拟潮玩管理模块

export const umPermissions = {
  uft: {
    view: "um:uft:view",
    create: "um:uft:create",
    edit: "um:uft:edit",
    delete: "um:uft:delete",
    open: "um:uft:open",
    transfer: "um:uft:transfer",
  },
};

export const umPermissionRoles = {
  [umPermissions.uft.view]: [
    "pt:hvv.um:admin",
    "pt:hvv.um:editor",
    "pt:hvv.um:viewer",
  ],
  [umPermissions.uft.create]: ["pt:hvv.um:admin"],
  [umPermissions.uft.edit]: ["pt:hvv.um:admin", "pt:hvv.um:editor"],
  [umPermissions.uft.delete]: ["pt:hvv.um:admin"],
  [umPermissions.uft.open]: ["pt:hvv.um:admin"],
  [umPermissions.uft.transfer]: ["pt:hvv.um:admin"],
};

export const umRoutes = {
  index: {
    path: "/um/user-figurine-tokens",
    permissions: [umPermissions.uft.view],
  },
  uft: {
    path: "/um/user-figurine-tokens",
    permissions: [umPermissions.uft.view],
  },
};
