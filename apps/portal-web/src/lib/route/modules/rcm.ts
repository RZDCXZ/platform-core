// 兑换卡管理模块

export const rcmPermissions = {
  campaign: {
    view: "rcm:campaign:view",
    create: "rcm:campaign:create",
    edit: "rcm:campaign:edit",
    delete: "rcm:campaign:delete",
    export: "rcm:campaign:export",
  },
  deviceGiftCard: {
    view: "rcm:deviceGiftCards:view",
    create: "rcm:deviceGiftCards:create",
    edit: "rcm:deviceGiftCards:edit",
    delete: "rcm:deviceGiftCards:delete",
    export: "rcm:deviceGiftCards:export",
    redeem: "rcm:deviceGiftCards:redeem",
  },
  dgcGenRecord: {
    view: "rcm:dgcGenRecord:view",
    create: "rcm:dgcGenRecord:create",
    export: "rcm:deviceGiftCards:export",
  },
  figurineCard: {
    view: "rcm:figurineCard:view",
    create: "rcm:figurineCard:create",
    edit: "rcm:figurineCard:edit",
    delete: "rcm:figurineCard:delete",
    export: "rcm:figurineCard:export",
    redeem: "rcm:figurineCard:redeem",
  },
  figurineCardGenRecord: {
    view: "rcm:figurineCardGenRecord:view",
    create: "rcm:figurineCardGenRecord:create",
    export: "rcm:figurineCardGenRecord:export",
  },
  generalCampaign: {
    view: "rcm:generalCampaign:view",
    create: "rcm:generalCampaign:create",
    edit: "rcm:generalCampaign:edit",
    delete: "rcm:generalCampaign:delete",
    export: "rcm:generalCampaign:export",
  },
  giftCard: {
    view: "rcm:giftCards:view",
    create: "rcm:giftCards:create",
    edit: "rcm:giftCards:edit",
    delete: "rcm:giftCards:delete",
    export: "rcm:giftCards:export",
    disable: "rcm:giftCards:disable",
    redeem: "rcm:giftCards:redeem",
  },
  gicGenRecord: {
    view: "rcm:gicGenRecord:view",
    create: "rcm:gicGenRecord:create",
    disable: "rcm:gicGenRecord:disable",
    export: "rcm:gicGenRecord:export",
  },
  plan: {
    view: "rcm:plan:view",
    create: "rcm:plan:create",
    edit: "rcm:plan:edit",
    delete: "rcm:plan:delete",
    export: "rcm:plan:export",
    disable: "rcm:plan:disable",
  },
};

export const rcmPermissionRoles = {
  [rcmPermissions.campaign.view]: [
    "pt:hvv.rcm:admin",
    "pt:hvv.rcm:editor",
    "pt:hvv.rcm:viewer",
  ],
  [rcmPermissions.campaign.create]: ["pt:hvv.rcm:admin"],
  [rcmPermissions.campaign.edit]: ["pt:hvv.rcm:admin", "pt:hvv.rcm:editor"],
  [rcmPermissions.campaign.delete]: ["pt:hvv.rcm:admin"],
  [rcmPermissions.campaign.export]: [
    "pt:hvv.rcm:admin",
    "pt:hvv.rcm:editor",
    "pt:hvv.rcm:viewer",
  ],
  [rcmPermissions.deviceGiftCard.view]: [
    "pt:hvv.rcm:admin",
    "pt:hvv.rcm:editor",
    "pt:hvv.rcm:viewer",
  ],
  [rcmPermissions.deviceGiftCard.create]: ["pt:hvv.rcm:admin"],
  [rcmPermissions.deviceGiftCard.edit]: [
    "pt:hvv.rcm:admin",
    "pt:hvv.rcm:editor",
  ],
  [rcmPermissions.deviceGiftCard.delete]: ["pt:hvv.rcm:admin"],
  [rcmPermissions.deviceGiftCard.export]: [
    "pt:hvv.rcm:admin",
    "pt:hvv.rcm:editor",
    "pt:hvv.rcm:viewer",
  ],
  [rcmPermissions.deviceGiftCard.redeem]: ["pt:hvv.rcm:admin"],
  [rcmPermissions.dgcGenRecord.view]: [
    "pt:hvv.rcm:admin",
    "pt:hvv.rcm:editor",
    "pt:hvv.rcm:viewer",
  ],
  [rcmPermissions.dgcGenRecord.create]: ["pt:hvv.rcm:admin"],
  [rcmPermissions.dgcGenRecord.export]: [
    "pt:hvv.rcm:admin",
    "pt:hvv.rcm:editor",
    "pt:hvv.rcm:viewer",
  ],
  [rcmPermissions.figurineCard.view]: [
    "pt:hvv.rcm:admin",
    "pt:hvv.rcm:editor",
    "pt:hvv.rcm:viewer",
  ],
  [rcmPermissions.figurineCard.create]: ["pt:hvv.rcm:admin"],
  [rcmPermissions.figurineCard.edit]: ["pt:hvv.rcm:admin", "pt:hvv.rcm:editor"],
  [rcmPermissions.figurineCard.delete]: ["pt:hvv.rcm:admin"],
  [rcmPermissions.figurineCard.export]: [
    "pt:hvv.rcm:admin",
    "pt:hvv.rcm:editor",
    "pt:hvv.rcm:viewer",
  ],
  [rcmPermissions.figurineCard.redeem]: ["pt:hvv.rcm:admin"],
  [rcmPermissions.figurineCardGenRecord.view]: [
    "pt:hvv.rcm:admin",
    "pt:hvv.rcm:editor",
    "pt:hvv.rcm:viewer",
  ],
  [rcmPermissions.figurineCardGenRecord.create]: ["pt:hvv.rcm:admin"],
  [rcmPermissions.figurineCardGenRecord.export]: [
    "pt:hvv.rcm:admin",
    "pt:hvv.rcm:editor",
    "pt:hvv.rcm:viewer",
  ],
  [rcmPermissions.generalCampaign.view]: [
    "pt:hvv.rcm:admin",
    "pt:hvv.rcm:editor",
    "pt:hvv.rcm:viewer",
  ],
  [rcmPermissions.generalCampaign.create]: ["pt:hvv.rcm:admin"],
  [rcmPermissions.generalCampaign.edit]: [
    "pt:hvv.rcm:admin",
    "pt:hvv.rcm:editor",
  ],
  [rcmPermissions.generalCampaign.delete]: ["pt:hvv.rcm:admin"],
  [rcmPermissions.generalCampaign.export]: [
    "pt:hvv.rcm:admin",
    "pt:hvv.rcm:editor",
    "pt:hvv.rcm:viewer",
  ],
  [rcmPermissions.giftCard.view]: [
    "pt:hvv.rcm:admin",
    "pt:hvv.rcm:editor",
    "pt:hvv.rcm:viewer",
  ],
  [rcmPermissions.giftCard.create]: ["pt:hvv.rcm:admin"],
  [rcmPermissions.giftCard.edit]: ["pt:hvv.rcm:admin", "pt:hvv.rcm:editor"],
  [rcmPermissions.giftCard.delete]: ["pt:hvv.rcm:admin"],
  [rcmPermissions.giftCard.export]: [
    "pt:hvv.rcm:admin",
    "pt:hvv.rcm:editor",
    "pt:hvv.rcm:viewer",
  ],
  [rcmPermissions.giftCard.disable]: ["pt:hvv.rcm:admin"],
  [rcmPermissions.giftCard.redeem]: ["pt:hvv.rcm:admin"],
  [rcmPermissions.gicGenRecord.view]: [
    "pt:hvv.rcm:admin",
    "pt:hvv.rcm:editor",
    "pt:hvv.rcm:viewer",
  ],
  [rcmPermissions.gicGenRecord.create]: ["pt:hvv.rcm:admin"],
  [rcmPermissions.gicGenRecord.disable]: ["pt:hvv.rcm:admin"],
  [rcmPermissions.gicGenRecord.export]: [
    "pt:hvv.rcm:admin",
    "pt:hvv.rcm:editor",
    "pt:hvv.rcm:viewer",
  ],
  [rcmPermissions.plan.view]: [
    "pt:hvv.rcm:admin",
    "pt:hvv.rcm:editor",
    "pt:hvv.rcm:viewer",
  ],
  [rcmPermissions.plan.create]: ["pt:hvv.rcm:admin"],
  [rcmPermissions.plan.edit]: ["pt:hvv.rcm:admin", "pt:hvv.rcm:editor"],
  [rcmPermissions.plan.delete]: ["pt:hvv.rcm:admin"],
  [rcmPermissions.plan.export]: [
    "pt:hvv.rcm:admin",
    "pt:hvv.rcm:editor",
    "pt:hvv.rcm:viewer",
  ],
  [rcmPermissions.plan.disable]: ["pt:hvv.rcm:admin", "pt:hvv.rcm:editor"],
};

export const rcmRoutes = {
  index: {
    path: "/rcm",
    permissions: [
      rcmPermissions.campaign.view,
      rcmPermissions.deviceGiftCard.view,
      rcmPermissions.dgcGenRecord.view,
      rcmPermissions.figurineCard.view,
      rcmPermissions.figurineCardGenRecord.view,
    ],
  },
  campaign: {
    path: "/rcm/campaign",
    permissions: [rcmPermissions.campaign.view],
  },
  deviceGiftCard: {
    path: "/rcm/device-gift-card",
    permissions: [rcmPermissions.deviceGiftCard.view],
  },
  dgcGenRecord: {
    path: "/rcm/dgc-gen-record",
    permissions: [rcmPermissions.dgcGenRecord.view],
  },
  figurineCard: {
    path: "/rcm/figurine-card",
    permissions: [rcmPermissions.figurineCard.view],
  },
  figurineCardGenRecord: {
    path: "/rcm/figurine-card-gen-record",
    permissions: [rcmPermissions.figurineCardGenRecord.view],
  },
  generalCampaign: {
    path: "/rcm/general-campaign",
    permissions: [rcmPermissions.generalCampaign.view],
  },
  giftCard: {
    path: "/rcm/gift-card",
    permissions: [rcmPermissions.giftCard.view],
  },
  gicGenRecord: {
    path: "/rcm/gic-gen-record",
    permissions: [rcmPermissions.gicGenRecord.view],
  },
  plan: {
    path: "/rcm/plan",
    permissions: [rcmPermissions.plan.view],
  },
};
