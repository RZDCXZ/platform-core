// 数字内容评审模块

export const dcaPermissions = {
  view: "dca:view",
  edit: "dca:edit",
  create: "dca:create",
  delete: "dca:delete",
  reset: "dca:reset",
};

export const dcaPermissionRoles = {
  [dcaPermissions.view]: [
    "pt:hvv.dca:admin",
    "pt:hvv.dca:editor",
    "pt:hvv.dca:viewer",
  ],
  [dcaPermissions.reset]: ["pt:hvv.dca:admin"],
  [dcaPermissions.edit]: ["pt:hvv.dca:admin", "pt:hvv.dca:editor"],
};

export const dcaRoutes = {
  index: {
    // 全部评审
    path: "/dca/all",
    permissions: [dcaPermissions.view],
  },
  pendingReview: {
    index: {
      path: "/dca/pending-review",
      permissions: [dcaPermissions.view],
    },
  },
};
