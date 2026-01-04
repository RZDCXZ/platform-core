// AIoT配置模块

export const aiotPermissions = {
  project: {
    view: "aiot:project:view",
    create: "aiot:project:create",
    edit: "aiot:project:edit",
    delete: "aiot:project:delete",
  },
};

export const aiotPermissionRoles = {
  [aiotPermissions.project.view]: [
    "pt:hvv.am:admin",
    "pt:hvv.am:editor",
    "pt:hvv.am:viewer",
  ],
  [aiotPermissions.project.create]: ["pt:hvv.am:admin"],
  [aiotPermissions.project.edit]: ["pt:hvv.am:admin", "pt:hvv.am:editor"],
  [aiotPermissions.project.delete]: ["pt:hvv.am:admin"],
};

export const aiotRoutes = {
  index: {
    path: "/aiot/project",
    permissions: [aiotPermissions.project.view],
  },
  project: {
    index: {
      path: "/aiot/project",
      permissions: [aiotPermissions.project.view],
    },
    gears: {
      path: (id: string) => `/aiot/project/${id}/gear`,
      permissions: [aiotPermissions.project.view],
    },
    agents: {
      path: (id: string) => `/aiot/project/${id}/agents`,
      permissions: [aiotPermissions.project.view],
    },
  },
};
