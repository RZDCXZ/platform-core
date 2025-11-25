import { env } from "@repo/ts-utils/env";

export const settings = env({
  port: 9527,
  prefix: "/auth/v1",
  mqtt: {
    url: "mqtt://localhost:1883",
    username: "admin",
    password: "admin",
    group: "haivivi",
    prefix: "haivivi/",
    clientId: "auth_server_" + Math.random().toString(16).substring(2, 10),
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
  registerOnLogin: true,
  email: {
    transporter: "nodemailer",
    fallback: true,
    nodemailer: {
      host: "smtp.qq.com",
      port: 465,
      secure: true,
      authorize: false,
      username: "haivivi",
      password: "haivivi",
      from: "haivivi@qq.com",
    },
    postmark: {
      token: "POSTMARK_API_TOKEN",
      from: "haivivi@qq.com",
    },
  },
  sms: {
    transporter: "aliyun",
    fallback: true,
    aliyun: {
      accessKeyId: "accessKeyId",
      secretAccessKey: "secretAccessKey",
      sign: "sign",
      intlSign: "intlSign",
      template: "template",
      intlTemplate: "intlTemplate",
    },
    volc: {
      smsAccount: "SmsAccount",
      accessKeyId: "AccessKeyId",
      secretKey: "SecretKey",
      sign: "sign",
      intlSign: "intlSign",
      template: "template",
      intlTemplate: "intlTemplate",
      encryptName: "EncryptName",
      encryptType: "AES256",
      encryptSecret: "EncryptSecret",
      encryptSalt: "EncryptSalt",
    },
  },
  captcha: {
    fake: true,
    fake_code: "123456",
    expiresInSec: 600, // 600s
    length: 6, // 长度
    email: {
      subject: "验证码", // 邮件主题
      templatePath: "templates/email.txt",
    },
  },
  jwt: {
    manual: true, // 手动签发
    manualIatSec: 60, // 提前签发时间，单位 秒
  },
  init: {
    namespace: {
      name: "root",
      key: "root",
    },
    user: {
      username: "root",
      password: "Hai12345",
      name: "超级管理员",
      super: true,
    },
    key: "root-session-key",
  },
  preset: {
    enabled: false,
    namespace: {
      name: "haivivi.cn",
      key: "haivivi.cn",
      registerDefaultRoles: ["biz:user"],
    },
    users: [
      {
        username: "admin",
        password: "Hai12345",
        name: "Haivivi 系统管理员",
        ns: "haivivi.cn",
        roles: ["sys:service", "sys:root"],
      },
    ],
  },
  authentication: {
    key: "root-session-key",
    tokenExpiresIn: "1h",
  },
  access: {
    control: {
      file: "access.yaml",
      watch: false,
    },
  },
  identityVerify: {
    provider: "fake" as const,
    fake: {
      enabled: true,
      fakeName: "张三",
      fakeIdentity: "888888888888888888",
    },
    aliyun: {
      appCode: "appCode",
      endpoint: "http://id2meta.market.alicloudapi.com/id2meta",
    },
    volc: {
      accessKeyId: "your_access_key",
      secretKey: "your_secret_key",
      endpoint: "https://shark.bytedance.com/open/api/v4/element_verify",
      appId: "your_app_id",
    },
  },
  // Include a combination of three out of the following: uppercase letters, lowercase letters, numbers, and special characters. Additionally, its length must be between 8 to 64 characters.
  // 包含 大写字母、小写字母、数字、特殊字符 中的三种组合，长度在 8-64 之间
  passwordRegExpString:
    "^(?:(?=(.*\\d))(?=(.*[A-Z]))(?=(.*[a-z]))|(?=(.*\\d))(?=(.*[A-Z]))(?=(.*[\\W_]))|(?=(.*\\d))(?=(.*[a-z]))(?=(.*[\\W_]))|(?=(.*[A-Z]))(?=(.*[a-z]))(?=(.*[\\W_]))).{8,64}$",
  crypto: {
    // encryptSecret 必须是16位、24位或32位字符,否则不能正确解密
    secret: "EncryptSecretAES",
    salt: "EncryptSalt",
  },
  json: {
    limit: "200kb",
  },
  push: {
    endpoint: "http://localhost:9532",
  },
  compliance: {
    enabled: false,
    debug: false,
    mock: true,
    window: {
      user: {
        maxResources: 5,
        maxWindowTime: 30000, // 30秒
      },
    },
    volc: {
      accessKeyId: "your_access_key",
      secretKey: "your_secret_key",
      appId: "your_app_id",
      accountId: "your_account_id",
    },
  },
});
