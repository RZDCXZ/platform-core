// DSPPM 产品管理模块

export const dsppmPermissions = {
  view: "dsppm:view",
  edit: "dsppm:edit",
  create: "dsppm:create",
  delete: "dsppm:delete",
};

export const dsppmPermissionRoles = {
  [dsppmPermissions.view]: [
    "pt:hvv.dsppm:viewer",
    "pt:hvv.dsppm:editor",
    "pt:hvv.dsppm:admin",
  ],
  [dsppmPermissions.edit]: ["pt:hvv.dsppm:editor", "pt:hvv.dsppm:admin"],
  [dsppmPermissions.create]: ["pt:hvv.dsppm:admin"],
  [dsppmPermissions.delete]: ["pt:hvv.dsppm:admin"],
};

export const dsppmRoutes = {
  index: {
    path: "/dsppm/product",
    permission: [dsppmPermissions.view],
  },
};
