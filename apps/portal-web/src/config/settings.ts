import { env } from "@repo/ts-utils/env/nextjs";

export const settings = env({
  auth: {
    endpoint: "http://localhost:9527",
  },
  pms: {
    endpoint: "http://localhost:9530",
  },
  portal: {
    endpoint: "http://localhost:9531",
  },
  push: {
    endpoint: "http://localhost:9532",
  },
  pal: {
    endpoint: "http://localhost:9529",
    user: {
      scopes: "bubblepal.haivivi.cn,giztoy.haivivi.cn",
    },
  },
  aiot: {
    endpoint: "http://localhost:9528",
    project: {
      key: "bubblepal.haivivi.cn",
    },
  },
  www: {
    endpoint: "https://www.uat.haivivi.com",
  },
  adminWeb: {
    endpoint: "https://admin-web.uat.haivivi.com",
  },
  redis: {
    host: "redis://localhost:6379",
  },
  authentication: {
    key: "root-session-key",
    redisStoreKey: "haivivi:portal-web:root-token",
  },
  oss: {
    domain: "https://s3.z-aliyun-stage.36node.com",
    endpoint: "https://s3.z-aliyun-stage.36node.com",
    accessKeyId: "g9YxzCl4Rrohj8Obhrst",
    accessKeySecret: "JWxBtBRpjapHc5BEn94ozswqvsTpDssrcZHt1AhX",
    bucket: "haivivi-dev",
    region: "cn",
    forcePathStyle: true,
    requestTimeout: 3000,
    maxSockets: 3000,
    prefix: "",
    virtualHostedStyle: false,
  },
  tus: {
    proto: "",
  },
  roles:
    "biz:user,biz:bubblepal-user,sys:root,sys:service,sys:pal-admin,sys:palgear-admin,sys:pms-admin," +
    "biz:bubblepal-csr,biz:work-report-admin,biz:work-report-viewer,biz:www-editor," +
    "biz:work-stock-admin,biz:work-stock-viewer,biz:work-stock-editor," +
    "biz:pal-editor,biz:resource-editor,biz:portal:editor,biz:portal:viewer," +
    "pt:hvv.pwc:admin,pt:hvv.pwc:editor,pt:hvv.pwc:viewer," +
    "pt:hvv.pm:admin,pt:hvv.pm:editor,pt:hvv.pm:viewer," +
    "pt:hvv.pp:admin,pt:hvv.pp:editor,pt:hvv.pp:viewer," +
    "pt:hvv.rm:admin,pt:hvv.rm:editor,pt:hvv.rm:viewer," +
    "pt:hvv.sm:admin,pt:hvv.sm:editor,pt:hvv.sm:viewer,pt:hvv.sm:erp-op," +
    "pt:hvv.sl:admin,pt:hvv.sl:editor,pt:hvv.sl:viewer,pt:hvv.sl:cs," +
    "pt:hvv.dcpam:admin,pt:hvv.dcpam:editor,pt:hvv.dcpam:viewer," +
    "pt:hvv.dcps:admin,pt:hvv.dcps:editor,pt:hvv.dcps:viewer," +
    "pt:hvv.dce:admin,pt:hvv.dce:editor,pt:hvv.dce:viewer," +
    "pt:hvv.cdcc:admin,pt:hvv.cdcc:editor,pt:hvv.cdcc:viewer," +
    "pt:hvv.dsppm:admin,pt:hvv.dsppm:editor,pt:hvv.dsppm:viewer," +
    "sys:manufacturer-bot," +
    "pt:hvv.dca:viewer,pt:hvv.dca:editor,pt:hvv.dca:admin," +
    "pt:hvv.dlm:viewer,pt:hvv.dlm:editor,pt:hvv.dlm:admin," +
    "pt:hvv.rpc:viewer,pt:hvv.rpc:editor,pt:hvv.rpc:admin," +
    "pt:hvv.mpm:admin,pt:hvv.mpm:editor,pt:hvv.mpm:viewer," +
    "pt:hvv.owc:admin,pt:hvv.owc:editor,pt:hvv.owc:viewer," +
    "pt:hvv.mm:admin,pt:hvv.mm:editor,pt:hvv.mm:viewer," +
    "pt:hvv.cpb:admin,pt:hvv.cpb:editor,pt:hvv.cpb:viewer," +
    "pt:hvv.apc:admin,pt:hvv.apc:editor,pt:hvv.apc:viewer," +
    "pt:hvv.bm:admin,pt:hvv.bm:editor,pt:hvv.bm:viewer," +
    "pt:hvv.cf:admin,pt:hvv.cf:editor,pt:hvv.cf:viewer," +
    "pt:hvv.rcm:admin,pt:hvv.rcm:editor,pt:hvv.rcm:viewer," +
    "pt:hvv.am:admin,pt:hvv.am:editor,pt:hvv.am:viewer," +
    "pt:hvv.um:admin,pt:hvv.um:editor,pt:hvv.um:viewer," +
    "pt:hvv.ach:admin,pt:hvv.ach:editor,pt:hvv.ach:viewer," +
    "pt:hvv.fm:admin,pt:hvv.fm:editor,pt:hvv.fm:viewer",
});
