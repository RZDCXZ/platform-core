// ERP 同步模块

export const erpSyncPermissions = {
  view: "erpSync:view",
  edit: "erpSync:edit",
  create: "erpSync:create",
  delete: "erpSync:delete",
};

export const erpSyncPermissionRoles = {
  [erpSyncPermissions.view]: [
    "pt:hvv.sm:admin",
    "pt:hvv.sm:editor",
    "pt:hvv.sm:viewer",
  ],
  [erpSyncPermissions.edit]: ["pt:hvv.sm:admin", "pt:hvv.sm:editor"],
  [erpSyncPermissions.create]: ["pt:hvv.sm:admin", "pt:hvv.sm:editor"],
  [erpSyncPermissions.delete]: ["pt:hvv.sm:admin"],
};

export const erpSyncRoutes = {
  index: {
    path: "/stock/erp-sync",
    permissions: [erpSyncPermissions.view],
  },
  create: {
    path: "/stock/erp-sync",
    permissions: [erpSyncPermissions.create],
  },
};
