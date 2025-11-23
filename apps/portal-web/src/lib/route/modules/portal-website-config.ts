// Portal 网站配置模块

export const portalWebsiteConfigPermissions = {
  view: "pwc:view",
  edit: "pwc:edit",
  create: "pwc:create",
  delete: "pwc:delete",
};

export const portalWebsiteConfigPermissionRoles = {
  [portalWebsiteConfigPermissions.view]: [
    "pt:hvv.pwc:admin",
    "pt:hvv.pwc:editor",
    "pt:hvv.pwc:viewer",
  ],
  [portalWebsiteConfigPermissions.edit]: [
    "pt:hvv.pwc:admin",
    "pt:hvv.pwc:editor",
  ],
  [portalWebsiteConfigPermissions.create]: ["pt:hvv.pwc:admin"],
  [portalWebsiteConfigPermissions.delete]: ["pt:hvv.pwc:admin"],
};

export const portalWebsiteConfigRoutes = {
  index: {
    path: "/portal-website-config/base-info",
  },
  baseInfo: {
    index: {
      path: "/portal-website-config/base-info",
      permissions: [portalWebsiteConfigPermissions.view],
    },
    edit: {
      path: "/portal-website-config/base-info/edit",
      permissions: [portalWebsiteConfigPermissions.edit],
    },
  },
  menu: {
    index: {
      path: "/portal-website-config/menu",
      permissions: [portalWebsiteConfigPermissions.view],
    },
    edit: {
      path: "/portal-website-config/menu/edit",
      permissions: [portalWebsiteConfigPermissions.edit],
    },
  },
  ad: {
    index: {
      path: "/portal-website-config/ad",
      permissions: [portalWebsiteConfigPermissions.view],
    },
    edit: {
      path: "/portal-website-config/ad/edit",
      permissions: [portalWebsiteConfigPermissions.edit],
    },
  },
  app: {
    index: {
      path: "/portal-website-config/app",
      permissions: [portalWebsiteConfigPermissions.view],
    },
    edit: {
      path: "/portal-website-config/app/edit",
      permissions: [portalWebsiteConfigPermissions.edit],
    },
  },
  push: {
    index: {
      path: "/portal-website-config/push-config",
      permissions: [portalWebsiteConfigPermissions.view],
    },
    edit: {
      path: "/portal-website-config/push-config/edit",
      permissions: [portalWebsiteConfigPermissions.edit],
    },
  },
};
