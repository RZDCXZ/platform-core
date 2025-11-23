// DCPS 数字内容企业自管理模块

export const dcpsPermissions = {
  view: "dcps:view",
  edit: "dcps:edit",
  create: "dcps:create",
  delete: "dcps:delete",
};

export const dcpsPermissionRoles = {
  [dcpsPermissions.view]: [
    "pt:hvv.dcps:admin",
    "pt:hvv.dcps:editor",
    "pt:hvv.dcps:viewer",
  ],
  [dcpsPermissions.edit]: ["pt:hvv.dcps:admin", "pt:hvv.dcps:editor"],
  [dcpsPermissions.create]: ["pt:hvv.dcps:admin"],
  [dcpsPermissions.delete]: ["pt:hvv.dcps:admin"],
};

export const dcpsRoutes = {
  index: {
    path: "/dcps/series",
    permission: [dcpsPermissions.view],
  },
  series: {
    show: {
      path: "/dcps/series",
      permission: [dcpsPermissions.view],
    },
    character: {
      view: {
        path: (series: string): string =>
          `/dcps/series/${series}/characters`,
        permission: [dcpsPermissions.view],
      },
    },
  },
};
