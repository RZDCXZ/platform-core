// 库存管理模块

export const stockPermissions = {
  view: "sm:viewer",
  orderSync: "sm:order-sync",
  updateStatus: "sm:update-status",
  updateStockStatus: "sm:update-stock-status",
};

export const stockPermissionRoles = {
  [stockPermissions.view]: [
    "pt:hvv.sm:admin",
    "pt:hvv.sm:editor",
    "pt:hvv.sm:viewer",
    "pt:hvv.sm:erp-op",
  ],
  [stockPermissions.orderSync]: ["pt:hvv.sm:admin", "pt:hvv.sm:editor"],
  [stockPermissions.updateStatus]: ["pt:hvv.sm:admin"],
  [stockPermissions.updateStockStatus]: ["pt:hvv.sm:admin"],
};

export const stockRoutes = {
  index: {
    path: "/stock/stats",
    permissions: [stockPermissions.view],
  },
  stats: {
    path: "/stock/stats",
    permissions: [stockPermissions.view],
  },
  items: {
    path: "/stock/items",
    permissions: [stockPermissions.view],
  },
};
