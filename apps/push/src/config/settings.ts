import { env } from "./env";

export const settings = env({
  port: 9527,
  prefix: "/push/v1",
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
  crypto: {
    // encryptSecret 必须是16位、24位或32位字符,否则不能正确解密
    secret: "EncryptSecretAES",
    salt: "EncryptSalt",
  },
});
