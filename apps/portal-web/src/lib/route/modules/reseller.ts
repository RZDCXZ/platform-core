// 经销商模块

export const resellerPermissions = {
  view: "reseller:view",
  edit: "reseller:edit",
  create: "reseller:create",
  delete: "reseller:delete",
};

export const resellerPermissionRoles = {
  [resellerPermissions.view]: [
    "pt:hvv.sm:admin",
    "pt:hvv.sm:editor",
    "pt:hvv.sm:viewer",
  ],
  [resellerPermissions.edit]: ["pt:hvv.sm:admin", "pt:hvv.sm:editor"],
  [resellerPermissions.create]: ["pt:hvv.sm:admin"],
  [resellerPermissions.delete]: ["pt:hvv.sm:admin"],
};

export const resellerRoutes = {
  index: {
    path: "/stock/reseller",
    permissions: [resellerPermissions.view],
  },
  show: {
    path: (id: string) => `/stock/reseller/${id}`,
    permissions: [resellerPermissions.view],
  },
};
