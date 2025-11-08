// 资源访问策略配置模块

export const rpcPermissions = {
  resourcePolicy: {
    view: "rpc:resourcePolicy:view",
    create: "rpc:resourcePolicy:create",
    edit: "rpc:resourcePolicy:edit",
    delete: "rpc:resourcePolicy:delete",
    sync: "rpc:resourcePolicy:sync",
  },
};

export const rpcPermissionRoles = {
  [rpcPermissions.resourcePolicy.view]: [
    "pt:hvv.rpc:admin",
    "pt:hvv.rpc:editor",
    "pt:hvv.rpc:viewer",
  ],
  [rpcPermissions.resourcePolicy.create]: ["pt:hvv.rpc:admin"],
  [rpcPermissions.resourcePolicy.edit]: ["pt:hvv.rpc:admin"],
  [rpcPermissions.resourcePolicy.delete]: ["pt:hvv.rpc:admin"],
  [rpcPermissions.resourcePolicy.sync]: ["pt:hvv.rpc:admin"],
};

export const rpcRoutes = {
  index: {
    path: "/rpc/resource-policy",
    permissions: [rpcPermissions.resourcePolicy.view],
  },
  resourcePolicy: {
    index: {
      path: "/rpc/resource-policy",
      permissions: [rpcPermissions.resourcePolicy.view],
    },
  },
};
