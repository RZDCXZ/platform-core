import { env } from "@repo/ts-utils/env";

export const settings = env({
  port: 9527,
  prefix: "/palgear/v1",
  mqtt: {
    url: "mqtt://localhost:1883",
    username: "admin",
    password: "admin",
    group: "haivivi",
    prefix: "haivivi/",
    clientId: "palgear_server_" + Math.random().toString(16).substring(2, 10),
    keepalive: 20,
    reconnectPeriod: 1000,
    resubscribe: true,
  },
  mongo: {
    url: "mongodb://localhost:27017/haivivi-local",
    testBaseUrl: "mongodb://localhost:27017",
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
    namespace: {
      name: "bubblepal",
      key: "bubblepal.haivivi.cn",
    },
    device: {
      bu: "bubblepal",
    },
  },
  auth: {
    endpoint: "http://localhost:9527",
  },
  aiot: {
    endpoint: "http://localhost:9528",
    project: {
      key: "bubblepal.haivivi.cn",
    },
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
});
