// DCE 数字内容编辑模块

export const dcePermissions = {
  view: "dce:view",
  edit: "dce:edit",
  create: "dce:create",
  delete: "dce:delete",
  shelf: "dce:shelf", // 上架
  switch: "dce:switch",
  label: {
    view: "dce:label:view",
    create: "dce:label:create",
    edit: "dce:label:edit",
    delete: "dce:label:delete",
  },
};

export const dcePermissionRoles = {
  [dcePermissions.view]: [
    "pt:hvv.dce:admin",
    "pt:hvv.dce:editor",
    "pt:hvv.dce:viewer",
  ],
  [dcePermissions.edit]: ["pt:hvv.dce:admin", "pt:hvv.dce:editor"],
  [dcePermissions.create]: ["pt:hvv.dce:admin"],
  [dcePermissions.delete]: ["pt:hvv.dce:admin"],
  [dcePermissions.shelf]: ["pt:hvv.dce:admin"],
  [dcePermissions.switch]: ["pt:hvv.dce:admin", "pt:hvv.dce:editor"],
  [dcePermissions.label.view]: [
    "pt:hvv.dce:admin",
    "pt:hvv.dce:editor",
    "pt:hvv.dce:viewer",
  ],
  [dcePermissions.label.create]: ["pt:hvv.dce:admin", "pt:hvv.dce:editor"],
  [dcePermissions.label.edit]: ["pt:hvv.dce:admin", "pt:hvv.dce:editor"],
  [dcePermissions.label.delete]: ["pt:hvv.dce:admin", "pt:hvv.dce:editor"],
};

export const dceRoutes = {
  index: {
    path: "/dce/character",
    permissions: [dcePermissions.view],
  },
  character: {
    index: {
      path: "/dce/character",
      permissions: [dcePermissions.view],
    },
    techInfo: {
      path: "/dce/character/tech-info",
      permissions: [dcePermissions.view],
    },
    triggerInfo: {
      path: "/dce/character/trigger-info",
      permissions: [dcePermissions.view],
    },
    figurineInfo: {
      path: "/dce/character/figurine-info",
      permissions: [dcePermissions.view],
    },
    configInfo: {
      path: "/dce/character/config-info",
      permissions: [dcePermissions.view],
    },
  },
  voice: {
    index: {
      path: "/dce/voice",
      permissions: [dcePermissions.view],
    },
    edit: {
      path: "/dce/voice/edit",
      permissions: [dcePermissions.edit],
    },
  },
  chatTopic: {
    index: {
      path: "/dce/chat-topic",
      permissions: [dcePermissions.view],
    },
  },
  podcast: {
    index: {
      path: "/dce/podcast",
      permissions: [dcePermissions.view],
    },
  },
  album: {
    index: {
      path: "/dce/album",
      permissions: [dcePermissions.view],
    },
  },
  presetPrompt: {
    index: {
      path: "/dce/preset-prompt",
      permissions: [dcePermissions.view],
    },
  },
  tag: {
    index: {
      path: "/dce/tag",
      permissions: [dcePermissions.view],
    },
  },
  tunedLlmModel: {
    index: {
      path: "/dce/tuned-llm-model",
      permissions: [dcePermissions.view],
    },
  },
  ttsModel: {
    index: {
      path: "/dce/tts-model",
      permissions: [dcePermissions.view],
    },
  },
};
