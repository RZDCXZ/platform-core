// 消息与推送管理模块
export const mpmPermissions = {
  message: {
    view: "mpm:message:view",
    create: "mpm:message:create",
    edit: "mpm:message:edit",
    delete: "mpm:message:delete",
  },
  deliveryRecord: {
    view: "mpm:deliveryRecord:view",
  },
};

export const mpmPermissionRoles = {
  [mpmPermissions.message.view]: [
    "pt:hvv.mpm:admin",
    "pt:hvv.mpm:editor",
    "pt:hvv.mpm:viewer",
  ],
  [mpmPermissions.message.create]: ["pt:hvv.mpm:admin"],
  [mpmPermissions.message.edit]: ["pt:hvv.mpm:admin"],
  [mpmPermissions.message.delete]: ["pt:hvv.mpm:admin"],
  [mpmPermissions.deliveryRecord.view]: [
    "pt:hvv.mpm:admin",
    "pt:hvv.mpm:editor",
    "pt:hvv.mpm:viewer",
  ],
};

export const mpmRoutes = {
  index: {
    path: "/mpm/message",
    permissions: [mpmPermissions.message.view],
  },
  message: {
    index: {
      path: "/mpm/message",
      permissions: [mpmPermissions.message.view],
    },
    create: {
      path: "/mpm/message/create",
      permissions: [mpmPermissions.message.create],
    },
    createAppPush: {
      path: "/mpm/message/create/app-push",
      permissions: [mpmPermissions.message.create],
    },
    createInbox: {
      path: "/mpm/message/create/inbox",
      permissions: [mpmPermissions.message.create],
    },
    edit: {
      path: (id: string) => `/mpm/message/${id}/edit`,
      permissions: [mpmPermissions.message.edit],
    },
    appPushEdit: {
      path: (id: string) => `/mpm/message/${id}/edit/app-push`,
      permissions: [mpmPermissions.message.edit],
    },
    inboxEdit: {
      path: (id: string) => `/mpm/message/${id}/edit/inbox`,
      permissions: [mpmPermissions.message.edit],
    },
    delete: {
      path: (id: string) => `/mpm/message/${id}/delete`,
      permissions: [mpmPermissions.message.delete],
    },
    appPushDetail: {
      path: (id: string) => `/mpm/message/${id}/view/app-push`,
      permissions: [mpmPermissions.message.view],
    },
    inboxDetail: {
      path: (id: string) => `/mpm/message/${id}/view/inbox`,
      permissions: [mpmPermissions.message.view],
    },
  },
  deliveryRecord: {
    index: {
      path: "/mpm/delivery-record",
      permissions: [mpmPermissions.deliveryRecord.view],
    },
    detail: {
      path: (id: string) => `/mpm/delivery-record/${id}`,
      permissions: [mpmPermissions.deliveryRecord.view],
    },
  },
};
