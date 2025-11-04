// 定义权限标识
export const permissions = {
  // Portal 配置
  portalWebsiteConfig: {
    view: "pwc:view",
    edit: "pwc:edit",
    create: "pwc:create",
    delete: "pwc:delete",
  },
  // cdcc 角色数字内容配置
  cdcc: {
    view: "cdcc:view",
    sort: "cdcc:sort",
    publish: "cdcc:publish",
  },
  // dce 数字内容编辑
  dce: {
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
  },
  dsppm: {
    view: "dsppm:view",
    edit: "dsppm:edit",
    create: "dsppm:create",
    delete: "dsppm:delete",
  },
  // 企业访问权限管理
  dcpam: {
    view: "dcpam:view",
    edit: "dcpam:edit",
    delete: "dcpam:delete",
  },
  // 数字内容企业自管理
  dcps: {
    view: "dcps:view",
    edit: "dcps:edit",
    create: "dcps:create",
    delete: "dcps:delete",
  },
  // 企业档案
  partnerProfile: {
    view: "pp:view",
    edit: "pp:edit",
    create: "pp:create",
    delete: "pp:delete",
  },
  // 合作伙伴
  partner: {
    view: "pm:viewer",
    edit: "pm:editor",
    create: "pm:admin",
    delete: "pm:admin",
  },
  resource: {
    view: "rm:view",
    edit: "rm:edit",
    create: "rm:create",
    delete: "rm:delete",
  },
  resourceLabels: {
    view: "rm:view",
    edit: "rm:edit",
    create: "rm:create",
    delete: "rm:delete",
  },
  reseller: {
    view: "reseller:view",
    edit: "reseller:edit",
    create: "reseller:create",
    delete: "reseller:delete",
  },
  erpSync: {
    view: "erpSync:view",
    edit: "erpSync:edit",
    create: "erpSync:create",
    delete: "erpSync:delete",
  },
  wdt: {
    view: "sm:viewer",
    edit: "sm:editor",
    create: "sm:create",
    delete: "sm:delete",
  },
  sn: {
    view: "sl:viewer",
    viewAccount: "sl:admin",
  },
  stock: {
    view: "sm:viewer",
    orderSync: "sm:order-sync",
    updateStatus: "sm:update-status",
    updateStockStatus: "sm:update-stock-status",
  },
  dca: {
    view: "dca:view",
    edit: "dca:edit",
    create: "dca:create",
    delete: "dca:delete",
    reset: "dca:reset",
  },
  dlm: {
    license: {
      view: "dlm:license:view",
      create: "dlm:license:create",
      delete: "dlm:license:delete",
      download: "dlm:license:download",
    },
    production: {
      view: "dlm:production:view",
      create: "dlm:production:create",
      download: "dlm:production:download",
    },
  },
  // 资源访问策略配置
  rpc: {
    resourcePolicy: {
      view: "rpc:resourcePolicy:view",
      create: "rpc:resourcePolicy:create",
      edit: "rpc:resourcePolicy:edit",
      delete: "rpc:resourcePolicy:delete",
      sync: "rpc:resourcePolicy:sync",
    },
  },
  // 访问策略配置
  apc: {
    accessPolicy: {
      view: "apc:accessPolicy:view",
      create: "apc:accessPolicy:create",
      edit: "apc:accessPolicy:edit",
      delete: "apc:accessPolicy:delete",
      sync: "apc:accessPolicy:sync",
    },
  },
  // 消息与推送管理
  mpm: {
    message: {
      view: "mpm:message:view",
      create: "mpm:message:create",
      edit: "mpm:message:edit",
      delete: "mpm:message:delete",
    },
    deliveryRecord: {
      view: "mpm:deliveryRecord:view",
    },
  },
  // 官网配置
  owc: {
    home: {
      view: "owc:home:view",
      edit: "owc:home:edit",
    },
    bubblepal: {
      view: "owc:bubblepal:view",
      edit: "owc:bubblepal:edit",
    },
    cocomate: {
      view: "owc:cocomate:view",
      edit: "owc:cocomate:edit",
    },
    application: {
      view: "owc:application:view",
      edit: "owc:application:edit",
    },
    aboutUs: {
      view: "owc:aboutUs:view",
      edit: "owc:aboutUs:edit",
    },
    support: {
      view: "owc:support:view",
      edit: "owc:support:edit",
    },
    shop: {
      view: "owc:shop:view",
      edit: "owc:shop:edit",
    },
    policy: {
      view: "owc:policy:view",
      edit: "owc:policy:edit",
    },
    document: {
      view: "owc:document:view",
      edit: "owc:document:edit",
    },
    leads: {
      view: "owc:leads:view",
    },
  },
  // 曲库
  mm: {
    audioTrack: {
      view: "mm:audioTrack:view",
      edit: "mm:audioTrack:edit",
      create: "mm:audioTrack:create",
      delete: "mm:audioTrack:delete",
    },
  },
  // 角色活跃度看板
  cpb: {
    overview: {
      view: "cpb:overview:view",
      edit: "cpb:overview:edit",
      create: "cpb:overview:create",
      delete: "cpb:overview:delete",
    },
  },
  // BOM 管理
  bm: {
    material: {
      view: "bm:material:view",
      edit: "bm:material:edit",
      create: "bm:material:create",
      delete: "bm:material:delete",
      archive: "bm:material:archive",
    },
    supplier: {
      view: "bm:supplier:view",
      manage: "bm:supplier:manage",
    },
    materialArchived: {
      view: "bm:materialArchived:view",
      restore: "bm:materialArchived:restore",
    },
  },
  // 用户反馈
  cf: {
    appWishList: {
      view: "cf:appWishList:view",
    },
    abuseReport: {
      view: "cf:abuseReport:view",
    },
  },
  // 兑换卡管理
  rcm: {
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
  },
};

// 定义权限所需的角色
const permissionRoles: Record<string, string[]> = {
  [permissions.portalWebsiteConfig.view]: [
    "pt:hvv.pwc:admin",
    "pt:hvv.pwc:editor",
    "pt:hvv.pwc:viewer",
  ],
  [permissions.portalWebsiteConfig.edit]: [
    "pt:hvv.pwc:admin",
    "pt:hvv.pwc:editor",
  ],
  [permissions.portalWebsiteConfig.create]: ["pt:hvv.pwc:admin"],
  [permissions.portalWebsiteConfig.delete]: ["pt:hvv.pwc:admin"],
  [permissions.cdcc.view]: [
    "pt:hvv.cdcc:admin",
    "pt:hvv.cdcc:editor",
    "pt:hvv.cdcc:viewer",
  ],
  [permissions.cdcc.sort]: ["pt:hvv.cdcc:admin", "pt:hvv.cdcc:editor"],
  [permissions.cdcc.publish]: ["pt:hvv.cdcc:admin", "pt:hvv.cdcc:editor"],
  [permissions.dce.view]: [
    "pt:hvv.dce:admin",
    "pt:hvv.dce:editor",
    "pt:hvv.dce:viewer",
  ],
  [permissions.dce.edit]: ["pt:hvv.dce:admin", "pt:hvv.dce:editor"],
  [permissions.dce.create]: ["pt:hvv.dce:admin"],
  [permissions.dce.delete]: ["pt:hvv.dce:admin"],
  [permissions.dce.shelf]: ["pt:hvv.dce:admin"],
  [permissions.dce.switch]: ["pt:hvv.dce:admin", "pt:hvv.dce:editor"],
  [permissions.dce.label.view]: [
    "pt:hvv.dce:admin",
    "pt:hvv.dce:editor",
    "pt:hvv.dce:viewer",
  ],
  [permissions.dce.label.create]: ["pt:hvv.dce:admin", "pt:hvv.dce:editor"],
  [permissions.dce.label.edit]: ["pt:hvv.dce:admin", "pt:hvv.dce:editor"],
  [permissions.dce.label.delete]: ["pt:hvv.dce:admin", "pt:hvv.dce:editor"],
  [permissions.dsppm.view]: [
    "pt:hvv.dsppm:viewer",
    "pt:hvv.dsppm:editor",
    "pt:hvv.dsppm:admin",
  ],
  [permissions.dsppm.edit]: ["pt:hvv.dsppm:editor", "pt:hvv.dsppm:admin"],
  [permissions.dsppm.create]: ["pt:hvv.dsppm:admin"],
  [permissions.dsppm.delete]: ["pt:hvv.dsppm:admin"],
  [permissions.dcpam.view]: [
    "pt:hvv.dcpam:admin",
    "pt:hvv.dcpam:editor",
    "pt:hvv.dcpam:viewer",
  ],
  [permissions.dcpam.edit]: ["pt:hvv.dcpam:admin", "pt:hvv.dcpam:editor"],
  [permissions.dcpam.delete]: ["pt:hvv.dcpam:admin"],
  [permissions.dcps.view]: [
    "pt:hvv.dcps:admin",
    "pt:hvv.dcps:editor",
    "pt:hvv.dcps:viewer",
  ],
  [permissions.dcps.edit]: ["pt:hvv.dcps:admin", "pt:hvv.dcps:editor"],
  [permissions.dcps.create]: ["pt:hvv.dcps:admin"],
  [permissions.dcps.delete]: ["pt:hvv.dcps:admin"],
  [permissions.partnerProfile.view]: [
    "pt:hvv.pp:admin",
    "pt:hvv.pp:editor",
    "pt:hvv.pp:viewer",
  ],
  [permissions.partnerProfile.edit]: ["pt:hvv.pp:admin", "pt:hvv.pp:editor"],
  [permissions.partnerProfile.create]: ["pt:hvv.pp:admin"],
  [permissions.partnerProfile.delete]: ["pt:hvv.pp:admin"],
  [permissions.partner.view]: [
    "pt:hvv.pm:admin",
    "pt:hvv.pm:editor",
    "pt:hvv.pm:viewer",
  ],
  [permissions.partner.edit]: ["pt:hvv.pm:admin", "pt:hvv.pm:editor"],
  [permissions.partner.create]: ["pt:hvv.pm:admin"],
  [permissions.partner.delete]: ["pt:hvv.pm:admin"],
  [permissions.resource.view]: [
    "pt:hvv.rm:admin",
    "pt:hvv.rm:editor",
    "pt:hvv.rm:viewer",
  ],
  [permissions.resource.edit]: ["pt:hvv.rm:admin", "pt:hvv.rm:editor"],
  [permissions.resource.create]: ["pt:hvv.rm:admin", "pt:hvv.rm:editor"],
  [permissions.resource.delete]: ["pt:hvv.rm:admin", "pt:hvv.rm:editor"],
  [permissions.resourceLabels.view]: [
    "pt:hvv.rm:admin",
    "pt:hvv.rm:editor",
    "pt:hvv.rm:viewer",
  ],
  [permissions.resourceLabels.edit]: ["pt:hvv.rm:admin", "pt:hvv.rm:editor"],
  [permissions.resourceLabels.create]: ["pt:hvv.rm:admin", "pt:hvv.rm:editor"],
  [permissions.resourceLabels.delete]: ["pt:hvv.rm:admin", "pt:hvv.rm:editor"],
  [permissions.reseller.view]: [
    "pt:hvv.sm:admin",
    "pt:hvv.sm:editor",
    "pt:hvv.sm:viewer",
  ],
  [permissions.reseller.edit]: ["pt:hvv.sm:admin", "pt:hvv.sm:editor"],
  [permissions.reseller.create]: ["pt:hvv.sm:admin"],
  [permissions.reseller.delete]: ["pt:hvv.sm:admin"],
  [permissions.erpSync.view]: [
    "pt:hvv.sm:admin",
    "pt:hvv.sm:editor",
    "pt:hvv.sm:viewer",
  ],
  [permissions.erpSync.edit]: ["pt:hvv.sm:admin", "pt:hvv.sm:editor"],
  [permissions.erpSync.create]: ["pt:hvv.sm:admin", "pt:hvv.sm:editor"],
  [permissions.erpSync.delete]: ["pt:hvv.sm:admin"],
  [permissions.wdt.view]: [
    "pt:hvv.sm:admin",
    "pt:hvv.sm:editor",
    "pt:hvv.sm:viewer",
  ],
  [permissions.wdt.edit]: ["pt:hvv.sm:admin", "pt:hvv.sm:editor"],
  [permissions.wdt.create]: ["pt:hvv.sm:admin"],
  [permissions.wdt.delete]: ["pt:hvv.sm:admin"],
  [permissions.sn.view]: [
    "pt:hvv.sl:admin",
    "pt:hvv.sl:editor",
    "pt:hvv.sl:viewer",
    "pt:hvv.sl:cs",
  ],
  [permissions.sn.viewAccount]: ["pt:hvv.sl:admin"],
  [permissions.stock.view]: [
    "pt:hvv.sm:admin",
    "pt:hvv.sm:editor",
    "pt:hvv.sm:viewer",
    "pt:hvv.sm:erp-op",
  ],
  [permissions.stock.orderSync]: ["pt:hvv.sm:admin", "pt:hvv.sm:editor"],
  [permissions.stock.updateStatus]: ["pt:hvv.sm:admin"],
  [permissions.stock.updateStockStatus]: ["pt:hvv.sm:admin"],
  [permissions.dca.view]: [
    "pt:hvv.dca:admin",
    "pt:hvv.dca:editor",
    "pt:hvv.dca:viewer",
  ],
  [permissions.dca.reset]: ["pt:hvv.dca:admin"],
  [permissions.dca.edit]: ["pt:hvv.dca:admin", "pt:hvv.dca:editor"],
  [permissions.dlm.license.view]: [
    "pt:hvv.dlm:admin",
    "pt:hvv.dlm:editor",
    "pt:hvv.dlm:viewer",
  ],
  [permissions.dlm.license.create]: ["pt:hvv.dlm:admin"],
  [permissions.dlm.license.delete]: ["pt:hvv.dlm:admin"],
  [permissions.dlm.license.download]: ["pt:hvv.dlm:admin", "pt:hvv.dlm:editor"],
  [permissions.dlm.production.view]: [
    "pt:hvv.dlm:admin",
    "pt:hvv.dlm:editor",
    "pt:hvv.dlm:viewer",
  ],
  [permissions.dlm.production.create]: ["pt:hvv.dlm:admin"],
  [permissions.dlm.production.download]: [
    "pt:hvv.dlm:admin",
    "pt:hvv.dlm:editor",
  ],
  // 资源访问策略配置
  [permissions.rpc.resourcePolicy.view]: [
    "pt:hvv.rpc:admin",
    "pt:hvv.rpc:editor",
    "pt:hvv.rpc:viewer",
  ],
  [permissions.rpc.resourcePolicy.create]: ["pt:hvv.rpc:admin"],
  [permissions.rpc.resourcePolicy.edit]: ["pt:hvv.rpc:admin"],
  [permissions.rpc.resourcePolicy.delete]: ["pt:hvv.rpc:admin"],
  [permissions.rpc.resourcePolicy.sync]: ["pt:hvv.rpc:admin"],

  // 访问策略配置
  [permissions.apc.accessPolicy.view]: [
    "pt:hvv.apc:admin",
    "pt:hvv.apc:editor",
    "pt:hvv.apc:viewer",
  ],
  [permissions.apc.accessPolicy.create]: ["pt:hvv.apc:admin"],
  [permissions.apc.accessPolicy.edit]: ["pt:hvv.apc:admin"],
  [permissions.apc.accessPolicy.delete]: ["pt:hvv.apc:admin"],
  [permissions.apc.accessPolicy.sync]: ["pt:hvv.apc:admin"],

  // 消息与推送管理
  [permissions.mpm.message.view]: [
    "pt:hvv.mpm:admin",
    "pt:hvv.mpm:editor",
    "pt:hvv.mpm:viewer",
  ],
  [permissions.mpm.message.create]: ["pt:hvv.mpm:admin"],
  [permissions.mpm.message.edit]: ["pt:hvv.mpm:admin"],
  [permissions.mpm.message.delete]: ["pt:hvv.mpm:admin"],
  [permissions.mpm.deliveryRecord.view]: [
    "pt:hvv.mpm:admin",
    "pt:hvv.mpm:editor",
    "pt:hvv.mpm:viewer",
  ],
  // 官网配置
  [permissions.owc.home.view]: [
    "pt:hvv.owc:admin",
    "pt:hvv.owc:editor",
    "pt:hvv.owc:viewer",
  ],
  [permissions.owc.home.edit]: ["pt:hvv.owc:admin", "pt:hvv.owc:editor"],
  [permissions.owc.bubblepal.view]: [
    "pt:hvv.owc:admin",
    "pt:hvv.owc:editor",
    "pt:hvv.owc:viewer",
  ],
  [permissions.owc.bubblepal.edit]: ["pt:hvv.owc:admin", "pt:hvv.owc:editor"],
  [permissions.owc.cocomate.view]: [
    "pt:hvv.owc:admin",
    "pt:hvv.owc:editor",
    "pt:hvv.owc:viewer",
  ],
  [permissions.owc.cocomate.edit]: ["pt:hvv.owc:admin", "pt:hvv.owc:editor"],
  [permissions.owc.application.view]: [
    "pt:hvv.owc:admin",
    "pt:hvv.owc:editor",
    "pt:hvv.owc:viewer",
  ],
  [permissions.owc.application.edit]: ["pt:hvv.owc:admin", "pt:hvv.owc:editor"],
  [permissions.owc.aboutUs.view]: [
    "pt:hvv.owc:admin",
    "pt:hvv.owc:editor",
    "pt:hvv.owc:viewer",
  ],
  [permissions.owc.aboutUs.edit]: ["pt:hvv.owc:admin", "pt:hvv.owc:editor"],
  [permissions.owc.support.view]: [
    "pt:hvv.owc:admin",
    "pt:hvv.owc:editor",
    "pt:hvv.owc:viewer",
  ],
  [permissions.owc.support.edit]: ["pt:hvv.owc:admin", "pt:hvv.owc:editor"],
  [permissions.owc.shop.view]: [
    "pt:hvv.owc:admin",
    "pt:hvv.owc:editor",
    "pt:hvv.owc:viewer",
  ],
  [permissions.owc.shop.edit]: ["pt:hvv.owc:admin", "pt:hvv.owc:editor"],
  [permissions.owc.policy.view]: [
    "pt:hvv.owc:admin",
    "pt:hvv.owc:editor",
    "pt:hvv.owc:viewer",
  ],
  [permissions.owc.policy.edit]: ["pt:hvv.owc:admin", "pt:hvv.owc:editor"],
  [permissions.owc.document.view]: [
    "pt:hvv.owc:admin",
    "pt:hvv.owc:editor",
    "pt:hvv.owc:viewer",
  ],
  [permissions.owc.document.edit]: ["pt:hvv.owc:admin", "pt:hvv.owc:editor"],
  [permissions.owc.support.view]: [
    "pt:hvv.owc:admin",
    "pt:hvv.owc:editor",
    "pt:hvv.owc:viewer",
  ],
  [permissions.owc.support.edit]: ["pt:hvv.owc:admin", "pt:hvv.owc:editor"],
  [permissions.owc.leads.view]: [
    "pt:hvv.owc:admin",
    "pt:hvv.owc:editor",
    "pt:hvv.owc:viewer",
  ],

  // 曲库
  [permissions.mm.audioTrack.view]: [
    "pt:hvv.mm:admin",
    "pt:hvv.mm:editor",
    "pt:hvv.mm:viewer",
  ],
  [permissions.mm.audioTrack.edit]: ["pt:hvv.mm:admin", "pt:hvv.mm:editor"],
  [permissions.mm.audioTrack.create]: ["pt:hvv.mm:admin"],
  [permissions.mm.audioTrack.delete]: ["pt:hvv.mm:admin"],

  // 角色活跃度看板
  [permissions.cpb.overview.view]: [
    "pt:hvv.cpb:admin",
    "pt:hvv.cpb:editor",
    "pt:hvv.cpb:viewer",
  ],
  [permissions.cpb.overview.edit]: ["pt:hvv.cpb:admin", "pt:hvv.cpb:editor"],
  [permissions.cpb.overview.create]: ["pt:hvv.cpb:admin"],
  [permissions.cpb.overview.delete]: ["pt:hvv.cpb:admin"],

  // BOM 管理
  [permissions.bm.material.view]: [
    "pt:hvv.bm:admin",
    "pt:hvv.bm:editor",
    "pt:hvv.bm:viewer",
  ],
  [permissions.bm.material.edit]: ["pt:hvv.bm:admin", "pt:hvv.bm:editor"],
  [permissions.bm.material.create]: ["pt:hvv.bm:admin"],
  [permissions.bm.material.delete]: ["pt:hvv.bm:admin"],
  [permissions.bm.material.archive]: ["pt:hvv.bm:admin"],
  [permissions.bm.materialArchived.view]: [
    "pt:hvv.bm:admin",
    "pt:hvv.bm:editor",
    "pt:hvv.bm:viewer",
  ],
  [permissions.bm.materialArchived.restore]: ["pt:hvv.bm:admin"],
  [permissions.bm.supplier.view]: [
    "pt:hvv.bm:admin",
    "pt:hvv.bm:editor",
    "pt:hvv.bm:viewer",
  ],
  [permissions.bm.supplier.manage]: ["pt:hvv.bm:admin", "pt:hvv.bm:editor"],

  // 用户反馈
  [permissions.cf.appWishList.view]: [
    "pt:hvv.cf:admin",
    "pt:hvv.cf:editor",
    "pt:hvv.cf:viewer",
  ],
  [permissions.cf.abuseReport.view]: [
    "pt:hvv.cf:admin",
    "pt:hvv.cf:editor",
    "pt:hvv.cf:viewer",
  ],

  // 兑换卡管理
  [permissions.rcm.campaign.view]: [
    "pt:hvv.rcm:admin",
    "pt:hvv.rcm:editor",
    "pt:hvv.rcm:viewer",
  ],
  [permissions.rcm.campaign.create]: ["pt:hvv.rcm:admin"],
  [permissions.rcm.campaign.edit]: ["pt:hvv.rcm:admin", "pt:hvv.rcm:editor"],
  [permissions.rcm.campaign.delete]: ["pt:hvv.rcm:admin"],
  [permissions.rcm.campaign.export]: [
    "pt:hvv.rcm:admin",
    "pt:hvv.rcm:editor",
    "pt:hvv.rcm:viewer",
  ],
  [permissions.rcm.deviceGiftCard.view]: [
    "pt:hvv.rcm:admin",
    "pt:hvv.rcm:editor",
    "pt:hvv.rcm:viewer",
  ],
  [permissions.rcm.deviceGiftCard.create]: [
    "pt:hvv.rcm:admin",
    "pt:hvv.rcm:editor",
  ],
  [permissions.rcm.deviceGiftCard.edit]: [
    "pt:hvv.rcm:admin",
    "pt:hvv.rcm:editor",
  ],
  [permissions.rcm.deviceGiftCard.delete]: ["pt:hvv.rcm:admin"],
  [permissions.rcm.deviceGiftCard.export]: [
    "pt:hvv.rcm:admin",
    "pt:hvv.rcm:editor",
  ],
  [permissions.rcm.deviceGiftCard.redeem]: [
    "pt:hvv.rcm:admin",
    "pt:hvv.rcm:editor",
  ],
  [permissions.rcm.dgcGenRecord.view]: [
    "pt:hvv.rcm:admin",
    "pt:hvv.rcm:editor",
    "pt:hvv.rcm:viewer",
  ],
  [permissions.rcm.dgcGenRecord.create]: [
    "pt:hvv.rcm:admin",
    "pt:hvv.rcm:editor",
  ],
  [permissions.rcm.dgcGenRecord.export]: [
    "pt:hvv.rcm:admin",
    "pt:hvv.rcm:editor",
    "pt:hvv.rcm:viewer",
  ],
  [permissions.rcm.figurineCard.view]: [
    "pt:hvv.rcm:admin",
    "pt:hvv.rcm:editor",
    "pt:hvv.rcm:viewer",
  ],
  [permissions.rcm.figurineCard.create]: [
    "pt:hvv.rcm:admin",
    "pt:hvv.rcm:editor",
  ],
  [permissions.rcm.figurineCard.edit]: [
    "pt:hvv.rcm:admin",
    "pt:hvv.rcm:editor",
  ],
  [permissions.rcm.figurineCard.delete]: ["pt:hvv.rcm:admin"],
  [permissions.rcm.figurineCard.export]: [
    "pt:hvv.rcm:admin",
    "pt:hvv.rcm:editor",
  ],
  [permissions.rcm.figurineCard.redeem]: [
    "pt:hvv.rcm:admin",
    "pt:hvv.rcm:editor",
  ],
  [permissions.rcm.figurineCardGenRecord.view]: [
    "pt:hvv.rcm:admin",
    "pt:hvv.rcm:editor",
    "pt:hvv.rcm:viewer",
  ],
  [permissions.rcm.figurineCardGenRecord.create]: [
    "pt:hvv.rcm:admin",
    "pt:hvv.rcm:editor",
  ],
  [permissions.rcm.figurineCardGenRecord.export]: [
    "pt:hvv.rcm:admin",
    "pt:hvv.rcm:editor",
    "pt:hvv.rcm:viewer",
  ],
};
//角色
export const superAdminRoles = ["pt:hvv:admin"];

// 工具函数：根据角色列表获取权限列表
export function getPermissionsByRoles(roles: string[]): string[] {
  const permissionsSet = new Set<string>();

  // 超级管理员直接拥有所有权限
  if (roles.some((role) => superAdminRoles.includes(role))) {
    return Object.keys(permissionRoles);
  }

  for (const [permission, requiredRoles] of Object.entries(permissionRoles)) {
    if (roles.some((role) => requiredRoles.includes(role))) {
      permissionsSet.add(permission);
    }
  }

  return Array.from(permissionsSet);
}

export interface PermissionCheckDto {
  requiredPermissions: string[]; // 权限要求的权限数组
  userPermissions: string[]; // 用户权限数组
  matchAll?: boolean; // 是否需要全部匹配，默认为 false：任意匹配即可
}
// 工具函数，判断用户是否拥有权限
export const checkPermission = ({
  requiredPermissions,
  userPermissions,
  matchAll = false,
}: PermissionCheckDto): boolean => {
  // 如果用户是超级管理员，直接返回 true
  if (
    userPermissions &&
    userPermissions.some((role) => superAdminRoles.includes(role))
  ) {
    return true;
  }
  if (!requiredPermissions) {
    return false; // 如果没有要求的权限，默认不通过
  }

  if (!requiredPermissions || requiredPermissions.length === 0) {
    return true; // 如果没有要求的权限，默认通过
  }

  // 检查权限匹配
  const hasPermission = matchAll
    ? requiredPermissions.every((permission) =>
        userPermissions.includes(permission),
      )
    : requiredPermissions.some((permission) =>
        userPermissions.includes(permission),
      );

  return hasPermission;
};
