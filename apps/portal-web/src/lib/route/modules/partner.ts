// 合作伙伴模块

export const partnerPermissions = {
  partners: {
    view: "partner:partners:view",
    edit: "partner:partners:edit",
    create: "partner:partners:create",
    delete: "partner:partners:delete",
  },
  deviceSeller: {
    view: "partner:device-sellers:view",
    edit: "partner:device-sellers:edit",
    create: "partner:device-sellers:create",
  },
};

export const partnerPermissionRoles = {
  [partnerPermissions.partners.view]: [
    "pt:hvv.pm:admin",
    "pt:hvv.pm:editor",
    "pt:hvv.pm:viewer",
  ],
  [partnerPermissions.partners.edit]: ["pt:hvv.pm:admin", "pt:hvv.pm:editor"],
  [partnerPermissions.partners.create]: ["pt:hvv.pm:admin"],
  [partnerPermissions.partners.delete]: ["pt:hvv.pm:admin"],
  [partnerPermissions.deviceSeller.view]: [
    "pt:hvv.pm:admin",
    "pt:hvv.pm:editor",
    "pt:hvv.pm:viewer",
  ],
  [partnerPermissions.deviceSeller.edit]: [
    "pt:hvv.pm:admin",
    "pt:hvv.pm:editor",
  ],
  [partnerPermissions.deviceSeller.create]: ["pt:hvv.pm:admin"],
};

export const partnerRoutes = {
  index: {
    path: "/partners",
    permissions: [partnerPermissions.partners.view],
  },
  show: {
    path: (id: string) => `/partners/${id}`,
    permissions: [partnerPermissions.partners.view],
  },
  create: {
    path: "/partners/create",
    permissions: [partnerPermissions.partners.create],
  },
  edit: {
    path: (id: string) => `/partners/${id}/edit`,
    permissions: [partnerPermissions.partners.edit],
  },
  deviceSellers: {
    path: "/partners/device-sellers",
    permissions: [partnerPermissions.deviceSeller.view],
  },
};
