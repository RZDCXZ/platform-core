// 企业档案模块

export const partnerProfilePermissions = {
  view: "pp:view",
  edit: "pp:edit",
  create: "pp:create",
  delete: "pp:delete",
};

export const partnerProfilePermissionRoles = {
  [partnerProfilePermissions.view]: [
    "pt:hvv.pp:admin",
    "pt:hvv.pp:editor",
    "pt:hvv.pp:viewer",
  ],
  [partnerProfilePermissions.edit]: ["pt:hvv.pp:admin", "pt:hvv.pp:editor"],
  [partnerProfilePermissions.create]: ["pt:hvv.pp:admin"],
  [partnerProfilePermissions.delete]: ["pt:hvv.pp:admin"],
};

export const partnerProfileRoutes = {
  index: {
    path: "/partner-profile/info",
    permissions: [partnerProfilePermissions.view],
  },
  info: {
    path: "/partner-profile/info",
    permissions: [partnerProfilePermissions.view],
  },
  user: {
    show: {
      path: (id: string) => `/partner-profile/user-mgt/users/${id}`,
      permissions: [partnerProfilePermissions.view],
    },
    create: {
      path: "/partner-profile/user-mgt/users/create",
      permissions: [partnerProfilePermissions.create],
    },
    edit: {
      path: (id: string) => `/partner-profile/user-mgt/users/${id}/edit`,
      permissions: [partnerProfilePermissions.edit],
    },
    view: {
      path: "/partner-profile/user-mgt",
      permissions: [partnerProfilePermissions.view],
    },
  },
  namespace: {
    show: {
      path: (id: string) => `/partner-profile/user-mgt/namespaces/${id}`,
      permissions: [partnerProfilePermissions.view],
    },
    create: {
      path: "/partner-profile/user-mgt/namespaces/create",
      permissions: [partnerProfilePermissions.create],
    },
    edit: {
      path: (id: string) =>
        `/partner-profile/user-mgt/namespaces/${id}/edit`,
      permissions: [partnerProfilePermissions.edit],
    },
  },
};
