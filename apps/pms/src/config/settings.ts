import { env } from "@repo/ts-utils/env";

export const settings = env({
  port: 9527,
  prefix: "/pms/v1",
  mqtt: {
    url: "mqtt://localhost:1883",
    username: "admin",
    password: "admin",
    group: "haivivi",
    prefix: "haivivi/",
    clientId: "pms_server_" + Math.random().toString(16).substring(2, 10),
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
  oss: {
    domain: "https://s3.z-aliyun-stage.36node.com",
    endpoint: "https://s3.z-aliyun-stage.36node.com",
    accessKeyId: "g9YxzCl4Rrohj8Obhrst",
    accessKeySecret: "JWxBtBRpjapHc5BEn94ozswqvsTpDssrcZHt1AhX",
    bucket: "haivivi-dev",
    archiveBucket: "haivivi-archive",
    region: "cn",
    forcePathStyle: true,
    requestTimeout: 3000,
    maxSockets: 3000,
    prefix: "",
    virtualHostedStyle: false,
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
  aiot: {
    endpoint: "http://localhost:9528",
    project: {
      key: "bubblepal.haivivi.cn",
    },
  },
  portal: {
    endpoint: "http://localhost:9531",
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
  erpSyncTmp: "erp-sync-tmp",
  licenseImportTmp: "license-import-tmp",
  erpSyncRecordLogDir: "portal",
  licenseImportRecordLogDir: "portal",
});
