// CDCC 角色数字内容配置模块

export const cdccPermissions = {
  view: "cdcc:view",
  sort: "cdcc:sort",
  publish: "cdcc:publish",
};

export const cdccPermissionRoles = {
  [cdccPermissions.view]: [
    "pt:hvv.cdcc:admin",
    "pt:hvv.cdcc:editor",
    "pt:hvv.cdcc:viewer",
  ],
  [cdccPermissions.sort]: ["pt:hvv.cdcc:admin", "pt:hvv.cdcc:editor"],
  [cdccPermissions.publish]: ["pt:hvv.cdcc:admin", "pt:hvv.cdcc:editor"],
};

export const cdccRoutes = {
  index: {
    path: "/cdcc/character",
    permissions: [cdccPermissions.view],
  },
  chatTopics: {
    path: (characterId: string): string =>
      `/cdcc/character/${characterId}/chat-topics`,
    permissions: [cdccPermissions.view],
  },
  voices: {
    path: (characterId: string): string =>
      `/cdcc/character/${characterId}/voices`,
    permissions: [cdccPermissions.view],
  },
};
