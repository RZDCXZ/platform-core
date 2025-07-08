import { env } from "./env";

export const settings = env({
  port: 9527,
  prefix: "/aiot/v1",
  mqtt: {
    url: "mqtt://localhost:1883",
    username: "admin",
    password: "admin",
    group: "haivivi",
    prefix: "haivivi/",
    clientId: "aiot_server_" + Math.random().toString(16).substring(2, 10),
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
      name: "haivivi",
      ns: "haivivi.com",
    },
    user: {
      username: "admin",
      password: "hai1234",
      name: "管理员",
      ns: "haivivi.com",
      super: true,
    },
    scope: {
      project: "aiot.haivivi.cn",
    },
  },
  auth: {
    endpoint: "http://localhost:9527",
  },
  authentication: {
    key: "root-session-key",
  },
  gear: {
    sessionExpiresIn: "2y",
    tokenExpiresIn: "6h",
    stateExpiresIn: 90 * 24 * 60 * 60, // 90 天
  },
  agent: {
    stateExpiresIn: 90 * 24 * 60 * 60, // 90 天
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
