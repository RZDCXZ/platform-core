// 角色活跃度看板模块

export const cpbPermissions = {
  overview: {
    view: "cpb:overview:view",
    edit: "cpb:overview:edit",
    create: "cpb:overview:create",
    delete: "cpb:overview:delete",
  },
};

export const cpbPermissionRoles = {
  [cpbPermissions.overview.view]: [
    "pt:hvv.cpb:admin",
    "pt:hvv.cpb:editor",
    "pt:hvv.cpb:viewer",
  ],
  [cpbPermissions.overview.edit]: ["pt:hvv.cpb:admin", "pt:hvv.cpb:editor"],
  [cpbPermissions.overview.create]: ["pt:hvv.cpb:admin"],
  [cpbPermissions.overview.delete]: ["pt:hvv.cpb:admin"],
};

export const cpbRoutes = {
  index: {
    path: "/cpb/overview",
    permissions: [cpbPermissions.overview.view],
  },
  overview: {
    path: "/cpb/overview",
    permissions: [cpbPermissions.overview.view],
  },
};
