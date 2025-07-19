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
    domain: "https://minio-api.z-ctyun-stage.36node.com",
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
});
