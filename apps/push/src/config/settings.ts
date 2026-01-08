import { env } from "@repo/ts-utils/env";

export const settings = env({
  port: 9527,
  prefix: "/push/v1",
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
});
