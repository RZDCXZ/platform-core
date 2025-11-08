// 资源管理模块

export const resourcePermissions = {
  view: "rm:view",
  edit: "rm:edit",
  create: "rm:create",
  delete: "rm:delete",
};

export const resourcePermissionRoles = {
  [resourcePermissions.view]: [
    "pt:hvv.rm:admin",
    "pt:hvv.rm:editor",
    "pt:hvv.rm:viewer",
  ],
  [resourcePermissions.edit]: ["pt:hvv.rm:admin", "pt:hvv.rm:editor"],
  [resourcePermissions.create]: ["pt:hvv.rm:admin", "pt:hvv.rm:editor"],
  [resourcePermissions.delete]: ["pt:hvv.rm:admin", "pt:hvv.rm:editor"],
};

export const resourceRoutes = {
  index: {
    path: "/resources",
    permissions: [resourcePermissions.view],
  },
  byLabel: {
    path: (labelId: string) => `/resources/by-label/${labelId}`,
    permissions: [resourcePermissions.view],
  },
  show: {
    path: (id: string) => `/resources/${id}`,
    permissions: [resourcePermissions.view],
  },
  edit: {
    path: (id: string) => `/resources/${id}/edit`,
    permissions: [resourcePermissions.edit],
  },
  bulkCreateResource: {
    path: "/resources/bulk-create-resource",
    permissions: [resourcePermissions.create],
  },
};

export const resourceLabelsPermissions = {
  view: "rm:view",
  edit: "rm:edit",
  create: "rm:create",
  delete: "rm:delete",
};

export const resourceLabelsPermissionRoles = {
  [resourceLabelsPermissions.view]: [
    "pt:hvv.rm:admin",
    "pt:hvv.rm:editor",
    "pt:hvv.rm:viewer",
  ],
  [resourceLabelsPermissions.edit]: ["pt:hvv.rm:admin", "pt:hvv.rm:editor"],
  [resourceLabelsPermissions.create]: ["pt:hvv.rm:admin", "pt:hvv.rm:editor"],
  [resourceLabelsPermissions.delete]: ["pt:hvv.rm:admin", "pt:hvv.rm:editor"],
};

export const resourceLabelsRoutes = {
  index: {
    path: "/resources/labels",
    permissions: [resourceLabelsPermissions.view],
  },
  show: {
    path: (id: string) => `/resources/labels/${id}`,
    permissions: [resourceLabelsPermissions.view],
  },
  create: {
    path: "/resources/labels/create",
    permissions: [resourceLabelsPermissions.create],
  },
  edit: {
    path: (id: string) => `/resources/labels/${id}/edit`,
    permissions: [resourceLabelsPermissions.edit],
  },
  bulkCreateResource: {
    path: (id: string) => `/resources/by-label/${id}/bulk-create-resource`,
    permissions: [resourcePermissions.create],
  },
};
