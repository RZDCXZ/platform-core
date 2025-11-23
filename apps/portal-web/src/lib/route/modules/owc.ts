// 官网配置模块

export const owcPermissions = {
  home: {
    view: "owc:home:view",
    edit: "owc:home:edit",
  },
  bubblepal: {
    view: "owc:bubblepal:view",
    edit: "owc:bubblepal:edit",
  },
  cocomate: {
    view: "owc:cocomate:view",
    edit: "owc:cocomate:edit",
  },
  application: {
    view: "owc:application:view",
    edit: "owc:application:edit",
  },
  aboutUs: {
    view: "owc:aboutUs:view",
    edit: "owc:aboutUs:edit",
  },
  support: {
    view: "owc:support:view",
    edit: "owc:support:edit",
  },
  shop: {
    view: "owc:shop:view",
    edit: "owc:shop:edit",
  },
  policy: {
    view: "owc:policy:view",
    edit: "owc:policy:edit",
  },
  document: {
    view: "owc:document:view",
    edit: "owc:document:edit",
  },
  leads: {
    view: "owc:leads:view",
  },
};

export const owcPermissionRoles = {
  [owcPermissions.home.view]: [
    "pt:hvv.owc:admin",
    "pt:hvv.owc:editor",
    "pt:hvv.owc:viewer",
  ],
  [owcPermissions.home.edit]: ["pt:hvv.owc:admin", "pt:hvv.owc:editor"],
  [owcPermissions.bubblepal.view]: [
    "pt:hvv.owc:admin",
    "pt:hvv.owc:editor",
    "pt:hvv.owc:viewer",
  ],
  [owcPermissions.bubblepal.edit]: ["pt:hvv.owc:admin", "pt:hvv.owc:editor"],
  [owcPermissions.cocomate.view]: [
    "pt:hvv.owc:admin",
    "pt:hvv.owc:editor",
    "pt:hvv.owc:viewer",
  ],
  [owcPermissions.cocomate.edit]: ["pt:hvv.owc:admin", "pt:hvv.owc:editor"],
  [owcPermissions.application.view]: [
    "pt:hvv.owc:admin",
    "pt:hvv.owc:editor",
    "pt:hvv.owc:viewer",
  ],
  [owcPermissions.application.edit]: ["pt:hvv.owc:admin", "pt:hvv.owc:editor"],
  [owcPermissions.aboutUs.view]: [
    "pt:hvv.owc:admin",
    "pt:hvv.owc:editor",
    "pt:hvv.owc:viewer",
  ],
  [owcPermissions.aboutUs.edit]: ["pt:hvv.owc:admin", "pt:hvv.owc:editor"],
  [owcPermissions.support.view]: [
    "pt:hvv.owc:admin",
    "pt:hvv.owc:editor",
    "pt:hvv.owc:viewer",
  ],
  [owcPermissions.support.edit]: ["pt:hvv.owc:admin", "pt:hvv.owc:editor"],
  [owcPermissions.shop.view]: [
    "pt:hvv.owc:admin",
    "pt:hvv.owc:editor",
    "pt:hvv.owc:viewer",
  ],
  [owcPermissions.shop.edit]: ["pt:hvv.owc:admin", "pt:hvv.owc:editor"],
  [owcPermissions.policy.view]: [
    "pt:hvv.owc:admin",
    "pt:hvv.owc:editor",
    "pt:hvv.owc:viewer",
  ],
  [owcPermissions.policy.edit]: ["pt:hvv.owc:admin", "pt:hvv.owc:editor"],
  [owcPermissions.document.view]: [
    "pt:hvv.owc:admin",
    "pt:hvv.owc:editor",
    "pt:hvv.owc:viewer",
  ],
  [owcPermissions.document.edit]: ["pt:hvv.owc:admin", "pt:hvv.owc:editor"],
  [owcPermissions.leads.view]: [
    "pt:hvv.owc:admin",
    "pt:hvv.owc:editor",
    "pt:hvv.owc:viewer",
  ],
};

export const owcRoutes = {
  index: {
    path: "/owc/home",
    permissions: [owcPermissions.home.view],
  },
  home: {
    path: "/owc/home",
    permissions: [owcPermissions.home.view],
  },
  bubblepal: {
    path: "/owc/bubblepal",
    permissions: [owcPermissions.bubblepal.view],
  },
  cocomate: {
    path: "/owc/cocomate",
    permissions: [owcPermissions.cocomate.view],
  },
  application: {
    path: "/owc/application",
    permissions: [owcPermissions.application.view],
  },
  aboutUs: {
    path: "/owc/about-us",
    permissions: [owcPermissions.aboutUs.view],
  },
  support: {
    path: "/owc/support",
    permissions: [owcPermissions.support.view],
  },
  shop: {
    path: "/owc/shop",
    permissions: [owcPermissions.shop.view],
  },
  policy: {
    path: "/owc/policy",
    permissions: [owcPermissions.policy.view],
  },
  document: {
    path: "/owc/document",
    permissions: [owcPermissions.document.view],
  },
  leads: {
    path: "/owc/leads",
    permissions: [owcPermissions.leads.view],
  },
};
