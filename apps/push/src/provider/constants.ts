/**
 * 阿里云短信服务配置键名常量-普通短信
 */
export const aliyunSmsConfigKeys = {
  /** 访问密钥Key */
  ACCESS_KEY_ID: "ALI_ACCESS_KEY_ID",
  /** 访问密钥Secret */
  SECRET_KEY: "ALI_SECRET_KEY",
};
/**
 * 阿里云短信服务配置键名常量-营销短信
 */
export const aliyunMktSmsConfigKeys = {
  /** 访问密钥Key */
  ACCESS_KEY_ID: "MKT_ALI_ACCESS_KEY_ID",
  /** 访问密钥Secret */
  SECRET_KEY: "MKT_ALI_SECRET_KEY",
};

/**
 * 火山云短信服务配置键名常量-普通短信
 */
export const hsyunSmsConfigKeys = {
  /** 短信账户 */
  SMS_ACCOUNT: "HSYUN_SMS_ACCOUNT",

  /** 接入账户 */
  ACCESS_ACCOUNT: "HSYUN_ACCESS_ACCOUNT",

  /** 访问密钥Key */
  ACCESS_KEY_ID: "HSYUN_ACCESS_KEY_ID",

  /** 访问密钥Secret */
  SECRET_KEY: "HSYUN_SECRET_KEY",

  /** 加密配置的名称 */
  ENCRYPTION_CONFIG_NAME: "HSYUN_ENCRYPTION_CONFIG_NAME",

  /** 加密方式（AES256、RSA2048） */
  ENCRYPTION_METHOD: "HSYUN_ENCRYPTION_METHOD",

  /** 加密密钥 */
  ENCRYPTION_KEY: "HSYUN_ENCRYPTION_KEY",

  /** 加密使用的“盐” */
  ENCRYPTION_SALT: "HSYUN_ENCRYPTION_SALT",
};

/**
 * 火山云短信服务配置键名常量-营销短信
 */
export const hsyunMktSmsConfigKeys = {
  /** 短信账户 */
  SMS_ACCOUNT: "MKT_HSYUN_SMS_ACCOUNT",

  /** 接入账户 */
  ACCESS_ACCOUNT: "MKT_HSYUN_ACCESS_ACCOUNT",

  /** 访问密钥Key */
  ACCESS_KEY_ID: "MKT_HSYUN_ACCESS_KEY_ID",

  /** 访问密钥Secret */
  SECRET_KEY: "MKT_HSYUN_SECRET_KEY",

  /** 加密配置的名称 */
  ENCRYPTION_CONFIG_NAME: "MKT_HSYUN_ENCRYPTION_CONFIG_NAME",

  /** 加密方式（AES256、RSA2048） */
  ENCRYPTION_METHOD: "MKT_HSYUN_ENCRYPTION_METHOD",

  /** 加密密钥 */
  ENCRYPTION_KEY: "MKT_HSYUN_ENCRYPTION_KEY",

  /** 加密使用的“盐” */
  ENCRYPTION_SALT: "MKT_HSYUN_ENCRYPTION_SALT",
};

/**
 * NodeMailer邮件服务配置键名常量-普通邮件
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
 * NodeMailer邮件服务配置键名常量-营销邮件
 */
export const nodeMailerMktEmailConfigKeys = {
  /** 邮件服务器地址*/
  SERVER_HOST: "MKT_SERVER_HOST",

  /** 邮件服务器端口号*/
  SERVER_PORT: "MKT_SERVER_PORT",

  /** 是否启用加密保护 */
  ENABLE_ENCRYPTION: "MKT_ENABLE_ENCRYPTION",

  /** 是否启用认证保护 */
  ENABLE_AUTH: "MKT_ENABLE_AUTH",

  /** 邮件服务器认证用户名 */
  USERNAME: "MKT_USERNAME",

  /** 邮件服务器认证密码 */
  PASSWORD: "MKT_PASSWORD",
};

/**
 * PostMark邮件服务配置键名常量-普通邮件
 */
export const postMarkEmailConfigKeys = {
  /** API Token*/
  API_TOKEN: "API_TOKEN",
};
/**
 * PostMark邮件服务配置键名常量-营销邮件
 */
export const postMarkMktEmailConfigKeys = {
  /** API Token*/
  API_TOKEN: "MKT_API_TOKEN",
};
