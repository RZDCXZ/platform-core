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
  auth: {
    endpoint: "http://localhost:9527",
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
  authentication: {
    key: "root-session-key",
  },
});
