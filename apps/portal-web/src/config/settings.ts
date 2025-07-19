import { env } from "./env";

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
  pal: {
    endpoint: "http://localhost:9529",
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
  roles:
    "biz:user,biz:bubblepal-user,sys:root,sys:service,sys:pal-admin,sys:pms-admin,biz:bubblepal-csr,biz:work-report-admin,biz:work-report-viewer,biz:www-editor,biz:work-stock-admin,biz:work-stock-viewer,biz:work-stock-editor,biz:pal-editor,biz:resource-editor,biz:portal:editor,biz:portal:viewer,pt:hvv.pwc:admin,pt:hvv.pwc:editor,pt:hvv.pwc:viewer,pt:hvv.pm:admin,pt:hvv.pm:editor,pt:hvv.pm:viewer,pt:hvv.pp:admin,pt:hvv.pp:editor,pt:hvv.pp:viewer,pt:hvv.rm:admin,pt:hvv.rm:editor,pt:hvv.rm:viewer,pt:hvv.sm:admin,pt:hvv.sm:editor,pt:hvv.sm:viewer,pt:hvv.sm:erp-op,pt:hvv.sl:admin,pt:hvv.sl:editor,pt:hvv.sl:viewer,pt:hvv.sl:cs,pt:hvv.dcpam:admin,pt:hvv.dcpam:editor,pt:hvv.dcpam:viewer,pt:hvv.dcps:admin,pt:hvv.dcps:editor,pt:hvv.dcps:viewer,pt:hvv.dce:admin,pt:hvv.dce:editor,pt:hvv.dce:viewer,pt:hvv.cdcc:admin,pt:hvv.cdcc:editor,pt:hvv.cdcc:viewer,pt:hvv.dsppm:admin,pt:hvv.dsppm:editor,pt:hvv.dsppm:viewer,pt:hvv.dca:viewer,pt:hvv.dca:editor,pt:hvv.dca:admin,",
  authentication: {
    key: "root-session-key",
    redisStoreKey: "haivivi:portal-web:root-token",
  },
  oss: {
    domain: "https://minio-api.z-ctyun-stage.36node.com/haivivi-uat",
    endpoint: "https://minio-api.z-ctyun-stage.36node.com",
    accessKeyId: "X5stX43sF6CcCofpv0oa",
    accessKeySecret: "CjX0w2gXZP5TL2gbWpz97zwtZqLJjIm2Yl65NNnH",
    bucket: "haivivi-uat",
    region: "cn",
    forcePathStyle: true,
    requestTimeout: 3000,
    maxSockets: 3000,
    prefix: "",
  },
  tus: {
    proto: "",
  },
});
