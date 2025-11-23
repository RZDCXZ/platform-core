// WDT 模块

export const wdtPermissions = {
  view: "sm:viewer",
  edit: "sm:editor",
  create: "sm:create",
  delete: "sm:delete",
};

export const wdtPermissionRoles = {
  [wdtPermissions.view]: [
    "pt:hvv.sm:admin",
    "pt:hvv.sm:editor",
    "pt:hvv.sm:viewer",
  ],
  [wdtPermissions.edit]: ["pt:hvv.sm:admin", "pt:hvv.sm:editor"],
  [wdtPermissions.create]: ["pt:hvv.sm:admin"],
  [wdtPermissions.delete]: ["pt:hvv.sm:admin"],
};

export const wdtRoutes = {
  warehouse: {
    index: {
      path: "/stock/wdt/warehouse",
      permissions: [wdtPermissions.view],
    },
  },
  store: {
    index: {
      path: "/stock/wdt/store",
      permissions: [wdtPermissions.view],
    },
  },
};
