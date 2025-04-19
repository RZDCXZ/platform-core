export const permissions = {
  portalWebsiteConfig: {
    view: ["pt:hvv.pwc:admin", "pt:hvv.pwc:editor", "pt:hvv.pwc:viewer"],
    edit: ["pt:hvv.pwc:admin", "pt:hvv.pwc:editor"],
    create: ["pt:hvv.pwc:admin"],
    delete: ["pt:hvv.pwc:admin"],
  },
  partner: {
    view: ["pt:hvv.pm:admin", "pt:hvv.pm:editor", "pt:hvv.pm:viewer"],
    edit: ["pt:hvv.pm:admin", "pt:hvv.pm:editor"],
    create: ["pt:hvv.pm:admin"],
    delete: ["pt:hvv.pm:admin"],
  },
  partnerProfile: {
    view: ["pt:hvv.pp:admin", "pt:hvv.pp:editor", "pt:hvv.pp:viewer"],
    edit: ["pt:hvv.pp:admin", "pt:hvv.pp:editor"],
    create: ["pt:hvv.pp:admin"],
    delete: ["pt:hvv.pp:admin"],
  },
  resource: {
    view: ["pt:hvv.rm:admin", "pt:hvv.rm:editor", "pt:hvv.rm:viewer"],
    edit: ["pt:hvv.rm:admin", "pt:hvv.rm:editor"],
    create: ["pt:hvv.rm:admin", "pt:hvv.rm:editor"],
    delete: ["pt:hvv.rm:admin", "pt:hvv.rm:editor"],
  },
  resourceLabels: {
    view: ["pt:hvv.rm:admin", "pt:hvv.rm:editor", "pt:hvv.rm:viewer"],
    edit: ["pt:hvv.rm:admin", "pt:hvv.rm:editor"],
    create: ["pt:hvv.rm:admin", "pt:hvv.rm:editor"],
    delete: ["pt:hvv.rm:admin", "pt:hvv.rm:editor"],
  },
  stock: {
    view: [
      "pt:hvv.sm:admin",
      "pt:hvv.sm:editor",
      "pt:hvv.sm:viewer",
      "pt:hvv.sm:erp-op",
    ],
    orderSync: ["pt:hvv.sm:admin", "pt:hvv.sm:editor"],
    updateStatus: ["pt:hvv.sm:admin"],
    updateStockStatus: ["pt:hvv.sm:admin"],
  },
  reseller: {
    view: ["pt:hvv.sm:admin", "pt:hvv.sm:editor", "pt:hvv.sm:viewer"],
    edit: ["pt:hvv.sm:admin", "pt:hvv.sm:editor"],
    create: ["pt:hvv.sm:admin"],
    delete: ["pt:hvv.sm:admin"],
  },
  erpSync: {
    view: ["pt:hvv.sm:admin", "pt:hvv.sm:editor", "pt:hvv.sm:viewer"],
    edit: ["pt:hvv.sm:admin", "pt:hvv.sm:editor"],
    create: ["pt:hvv.sm:admin", "pt:hvv.sm:editor"],
    delete: ["pt:hvv.sm:admin"],
  },
  wdt: {
    view: ["pt:hvv.pp:admin", "pt:hvv.pp:editor", "pt:hvv.pp:viewer"],
    edit: ["pt:hvv.pp:admin", "pt:hvv.pp:editor"],
    create: ["pt:hvv.pp:admin"],
    delete: ["pt:hvv.pp:admin"],
  },
  sn: {
    view: [
      "pt:hvv.sl:admin",
      "pt:hvv.sl:editor",
      "pt:hvv.sl:viewer",
      "pt:hvv.sl:cs",
    ],
  },
  dcpam: {
    view: ["pt:hvv.dcpam:admin", "pt:hvv.dcpam:editor", "pt:hvv.dcpam:viewer"],
    edit: ["pt:hvv.dcpam:admin", "pt:hvv.dcpam:editor"],
    delete: ["pt:hvv.dcpam:admin"],
  },
  dcps: {
    view: ["pt:hvv.dcps:admin", "pt:hvv.dcps:editor", "pt:hvv.dcps:viewer"],
    edit: ["pt:hvv.dcps:admin", "pt:hvv.dcps:editor"],
    delete: ["pt:hvv.dcps:admin"],
    create: ["pt:hvv.dcps:admin"],
  },
  dce: {
    view: ["pt:hvv.dce:admin", "pt:hvv.dce:editor", "pt:hvv.dce:viewer"],
    edit: ["pt:hvv.dce:admin", "pt:hvv.dce:editor"],
    create: ["pt:hvv.dce:admin"],
    delete: ["pt:hvv.dce:admin"],
  },
  cdcc: {
    view: ["pt:hvv.cdcc:admin", "pt:hvv.cdcc:editor", "pt:hvv.cdcc:viewer"],
    sort: ["pt:hvv.cdcc:admin", "pt:hvv.cdcc:editor"],
    publish: ["pt:hvv.cdcc:admin"],
  },
};
