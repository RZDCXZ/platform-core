export const errCodes: Record<string, string> = {
  USER_NOT_FOUND: "用户不存在",
  USER_OR_PASSWORD_ERROR: "用户名或密码错误",
  USER_OR_PASSWORD_ERROR_OLD_PASSWORD: "旧密码不匹配",
  WEAK_PASSWORD_NEW_PASSWORD: "密码不符合规则",
};

export const partnerErrCodes: Record<string, string> = {
  LOGIN_NS_KEY_NOT_FOUND_LOGIN_NS_KEY: "登录命名空间 不存在",
  DUPLICATE_LOGIN_NS_KEY: "登录命名空间 重复",
  DUPLICATE_LOGIN_EMAIL_DOMAIN: "登录邮箱域 重复",
  "PRODUCTS_NOT_MATCH_ACL.PRODUCTS": "产品范围不匹配",
  "ROLES_NOT_MATCH_ACL.ROLES": "角色范围不匹配",
  "DEVICESERIES_NOT_MATCH_ACL.DEVICESERIES": "设备系列不匹配",
  "NAMESPACES_NOT_MATCH_ACL.NAMESPACES": "报告的用户范围不匹配",
};
export const resourceErrCodes: Record<string, string> = {
  RESOURCE_LABEL_NOT_FOUND: "标签不存在",
  DUPLICATE_PARTNER_KEY: "资源 key 重复，无法保存",
};
export const resourceLabelErrCodes: Record<string, string> = {
  DUPLICATE_PARTNER_KEY: "标签 key 重复",
};

export const userErrCodes: Record<string, string> = {
  WEAK_PASSWORD_PASSWORD: "密码不符合规则",
  WEAK_PASSWORD_NEW_PASSWORD: "密码不符合规则",
  DUPLICATE_SCOPE_EMAIL: "邮箱已存在,请重新输入",
};
export const namespaceErrCodes: Record<string, string> = {
  DUPLICATE_KEY_PARENT: "部门简称重复",
};
export const resellerErrCodes: Record<string, string> = {
  DUPLICATE_NAME_BU: "经销商名已存在,请重新输入",
};
export const SESSION_TOKEN_THRESHOLD = 30; // 在 token 过期前多少分钟

export const triggerErrCodes: Record<string, string> = {
  DUPLICATE_KEY: "唯一 KEY 已存在",
};

export const resourcePolicyErrCodes: Record<string, string> = {
  DUPLICATE_SCOPE_LEVEL_SCOPE_RESOURCE_TYPE_RESOURCE: "该资源访问策略已存在",
  DUPLICATE_DISPLAY_ORDER: "重复的展示顺序",
};
