export const fmPermissions = {
  firmwares: {
    view: "fm:firmwares:view",
    edit: "fm:firmwares:edit",
    create: "fm:firmwares:create",
    delete: "fm:firmwares:delete",
  },
};

export const fmPermissionRoles = {
  [fmPermissions.firmwares.view]: [
    "pt:hvv.fm:admin",
    "pt:hvv.fm:editor",
    "pt:hvv.fm:viewer",
  ],
  [fmPermissions.firmwares.edit]: ["pt:hvv.fm:admin", "pt:hvv.fm:editor"],
  [fmPermissions.firmwares.create]: ["pt:hvv.fm:admin"],
  [fmPermissions.firmwares.delete]: ["pt:hvv.fm:admin"],
};

export const fmRoutes = {
  index: {
    path: "/fm/firmwares",
    permissions: [fmPermissions.firmwares.view],
  },
  firmwares: {
    path: "/fm/firmwares",
    permissions: [fmPermissions.firmwares.view],
  },
};
