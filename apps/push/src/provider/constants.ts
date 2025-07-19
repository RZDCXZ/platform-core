/**
 * 阿里云短信服务配置键名常量
 */
export const aliyunSmsConfigKeys = {
  /** 访问密钥Key */
  ACCESS_KEY_ID: "ACCESS_KEY_ID",
  /** 访问密钥Secret */
  SECRET_KEY: "SECRET_KEY",
};

/**
 * 火山云短信服务配置键名常量
 */
export const hsyunSmsConfigKeys = {
  /** 短信账户 */
  SMS_ACCOUNT: "SMS_ACCOUNT",

  /** 访问密钥Key */
  ACCESS_KEY_ID: "ACCESS_KEY_ID",

  /** 访问密钥Secret */
  SECRET_KEY: "SECRET_KEY",

  /** 加密配置的名称 */
  ENCRYPTION_CONFIG_NAME: "ENCRYPTION_CONFIG_NAME",

  /** 加密方式（AES256、RSA2048） */
  ENCRYPTION_METHOD: "ENCRYPTION_METHOD",

  /** 加密密钥 */
  ENCRYPTION_KEY: "ENCRYPTION_KEY",

  /** 加密使用的“盐” */
  ENCRYPTION_SALT: "ENCRYPTION_SALT",
};

/**
 * NodeMailer邮件服务配置键名常量
 */
export const nodeMailerEmailConfigKeys = {
  /** 邮件服务器地址*/
  SERVER_HOST: "SERVER_HOST",

  /** 邮件服务器端口号*/
  SERVER_PORT: "SERVER_PORT",

  /** 是否启用加密保护 */
  ENABLE_ENCRYPTION: "ENABLE_ENCRYPTION",

  /** 是否启用认证保护 */
  ENABLE_AUTH: "ENABLE_AUTH",

  /** 邮件服务器认证用户名 */
  USERNAME: "USERNAME",

  /** 邮件服务器认证密码 */
  PASSWORD: "PASSWORD",
};

/**
 * PostMark邮件服务配置键名常量-普通邮件
 */
export const postMarkEmailConfigKeys = {
  /** API Token*/
  API_TOKEN: "API_TOKEN",
};

/**
 * 极光推送服务配置键名常量
 */
export const jiguangAppConfigKeys = {
  /** 应用标识 */
  APP_KEY: "APP_KEY",
  /** 主密钥 */
  MASTER_SECRET: "MASTER_SECRET",
  /** 消息存活时间 */
  TIMETOLIVE: "TIMETOLIVE",
};
