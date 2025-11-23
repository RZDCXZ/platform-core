// 曲库模块

export const mmPermissions = {
  audioTrack: {
    view: "mm:audioTrack:view",
    edit: "mm:audioTrack:edit",
    create: "mm:audioTrack:create",
    delete: "mm:audioTrack:delete",
  },
};

export const mmPermissionRoles = {
  [mmPermissions.audioTrack.view]: [
    "pt:hvv.mm:admin",
    "pt:hvv.mm:editor",
    "pt:hvv.mm:viewer",
  ],
  [mmPermissions.audioTrack.edit]: ["pt:hvv.mm:admin", "pt:hvv.mm:editor"],
  [mmPermissions.audioTrack.create]: ["pt:hvv.mm:admin"],
  [mmPermissions.audioTrack.delete]: ["pt:hvv.mm:admin"],
};

export const mmRoutes = {
  index: {
    path: "/mm/audio-track",
    permissions: [mmPermissions.audioTrack.view],
  },
  audioTrack: {
    index: {
      path: "/mm/audio-track",
      permissions: [mmPermissions.audioTrack.view],
    },
    bulkUpload: {
      path: "/mm/audio-track/bulk-upload",
      permissions: [mmPermissions.audioTrack.create],
    },
  },
};
