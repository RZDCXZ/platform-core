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
    "pt:hvv.aiot:admin",
    "pt:hvv.aiot:editor",
    "pt:hvv.aiot:viewer",
  ],
  [aiotPermissions.project.create]: ["pt:hvv.aiot:admin"],
  [aiotPermissions.project.edit]: ["pt:hvv.aiot:admin", "pt:hvv.aiot:editor"],
  [aiotPermissions.project.delete]: ["pt:hvv.aiot:admin"],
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
