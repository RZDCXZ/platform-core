// BOM 管理模块

export const bmPermissions = {
  material: {
    view: "bm:material:view",
    edit: "bm:material:edit",
    create: "bm:material:create",
    delete: "bm:material:delete",
    archive: "bm:material:archive",
  },
  supplier: {
    view: "bm:supplier:view",
    manage: "bm:supplier:manage",
  },
  materialArchived: {
    view: "bm:materialArchived:view",
    restore: "bm:materialArchived:restore",
  },
};

export const bmPermissionRoles = {
  [bmPermissions.material.view]: [
    "pt:hvv.bm:admin",
    "pt:hvv.bm:editor",
    "pt:hvv.bm:viewer",
  ],
  [bmPermissions.material.edit]: ["pt:hvv.bm:admin", "pt:hvv.bm:editor"],
  [bmPermissions.material.create]: ["pt:hvv.bm:admin"],
  [bmPermissions.material.delete]: ["pt:hvv.bm:admin"],
  [bmPermissions.material.archive]: ["pt:hvv.bm:admin"],
  [bmPermissions.materialArchived.view]: [
    "pt:hvv.bm:admin",
    "pt:hvv.bm:editor",
    "pt:hvv.bm:viewer",
  ],
  [bmPermissions.materialArchived.restore]: ["pt:hvv.bm:admin"],
  [bmPermissions.supplier.view]: [
    "pt:hvv.bm:admin",
    "pt:hvv.bm:editor",
    "pt:hvv.bm:viewer",
  ],
  [bmPermissions.supplier.manage]: ["pt:hvv.bm:admin", "pt:hvv.bm:editor"],
};

export const bmRoutes = {
  index: {
    path: "/bm/material",
    permissions: [bmPermissions.material.view],
  },
  material: {
    path: "/bm/material",
    permissions: [bmPermissions.material.view],
  },
  materialArchived: {
    path: "/bm/material-archived",
    permissions: [bmPermissions.materialArchived.view],
  },
};
