// 合作伙伴模块

export const partnerPermissions = {
  view: "pm:viewer",
  edit: "pm:editor",
  create: "pm:admin",
  delete: "pm:admin",
};

export const partnerPermissionRoles = {
  [partnerPermissions.view]: [
    "pt:hvv.pm:admin",
    "pt:hvv.pm:editor",
    "pt:hvv.pm:viewer",
  ],
  [partnerPermissions.edit]: ["pt:hvv.pm:admin", "pt:hvv.pm:editor"],
  [partnerPermissions.create]: ["pt:hvv.pm:admin"],
  [partnerPermissions.delete]: ["pt:hvv.pm:admin"],
};

export const partnerRoutes = {
  index: {
    path: "/partners",
    permissions: [partnerPermissions.view],
  },
  show: {
    path: (id: string) => `/partners/${id}`,
    permissions: [partnerPermissions.view],
  },
  create: {
    path: "/partners/create",
    permissions: [partnerPermissions.create],
  },
  edit: {
    path: (id: string) => `/partners/${id}/edit`,
    permissions: [partnerPermissions.edit],
  },
};
