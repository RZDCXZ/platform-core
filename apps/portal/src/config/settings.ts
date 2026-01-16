import { env } from "@repo/ts-utils/env";

export const settings = env({
  port: 9527,
  prefix: "/portal/v1",
  mqtt: {
    url: "mqtt://localhost:1883",
    username: "admin",
    password: "admin",
    group: "haivivi",
    prefix: "haivivi/",
    clientId: "portal_server_" + Math.random().toString(16).substring(2, 10),
    keepalive: 20,
    reconnectPeriod: 1000,
    resubscribe: true,
  },
  mongo: {
    url: "mongodb://localhost:27017/haivivi-local",
    testBaseUrl: "mongodb://localhost:27017",
    indexSync: {
      enabled: true,
      failOnError: false,
    },
  },
  memcached: {
    url: "localhost:11211",
  },
  redis: {
    host: "localhost",
  },
  swagger: {
    username: "admin",
    password: "Hai12345",
  },
  init: {
    bu: "bubblepal",
  },
  auth: {
    endpoint: "http://localhost:9527",
  },
  pal: {
    endpoint: "http://localhost:9529",
  },
  pms: {
    endpoint: "http://localhost:9530",
  },
  authentication: {
    key: "root-session-key",
  },
  access: {
    control: {
      file: "access.yaml",
      watch: false,
    },
  },
  json: {
    limit: "200kb",
  },
  log: {
    level: "verbose,debug,log,warn,error",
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
