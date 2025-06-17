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
  email: {
    transporter: "nodemailer",
    fallback: true,
    nodemailer: {
      host: "smtp.gmail.com",
      port: 587,
      secure: false,
      authorize: true,
      username: "your-email@gmail.com",
      password: "your-app-password",
      from: "your-email@gmail.com",
    },
    postmark: {
      token: "POSTMARK_API_TOKEN",
      from: "haivivi@qq.com",
    },
  },
});
