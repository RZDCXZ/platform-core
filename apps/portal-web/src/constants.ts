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

export const labelErrCodes: Record<string, string> = {
  DUPLICATE_NAME: "Label名不可重复",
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

export const accessPolicyErrCodes: Record<string, string> = {
  DUPLICATE_SCOPE_RESOURCE: "该访问策略已存在",
  DUPLICATE_DISPLAY_ORDER: "重复的展示顺序",
};

export const messageErrCodes: Record<string, string> = {
  // Validation errors
  VALIDATE_FAILED_SCHEDULED_AT: "计划发送时间校验失败，请重新选择时间",
  VALIDATE_FAILED_EXPIRES_AT: "过期时间校验失败，请重新选择时间",
  VALIDATE_FAILED_CHANNEL_CONFIG: "渠道配置校验失败，请检查语言是否重复",
  MESSAGE_SCHEDULE_INVALID: "计划发送时间不能为过去时间，请重新选择",
  MESSAGE_SCHEDULED_BEFORE_NOW: "计划发送时间必须大于当前时间，请重新选择",
  MESSAGE_EXPIRES_BEFORE_SCHEDULED:
    "过期时间必须大于计划发送时间，请调整时间设置",

  // Resource not found errors
  PROJECT_NOT_FOUND: "项目不存在",
  MESSAGE_NOT_FOUND: "消息不存在",
  SMS_TEMPLATE_NOT_FOUND: "短信模板不存在",
  SMS_SIGNATURE_NOT_FOUND: "短信签名不存在",
  SMS_SIGNATURE_NAME_NOT_FOUND: "短信签名名称不存在",
  PROVIDER_NOT_FOUND: "服务提供商不存在",
  RECIPIENT_NOT_FOUND: "接收人不存在",

  // Business logic errors
  SMS_TEMPLATE_NOT_BELONG_PROJECT: "短信模板不属于该项目，请选择正确的模板",
  SMS_SIGNATURE_NOT_BELONG_PROJECT: "短信签名不属于该项目，请选择正确的签名",
  SMS_SIGNATURE_PROVIDER_NOT_MATCH: "短信签名和模板的服务商不匹配，请检查配置",
  RECIPIENT_NOT_BELONG_PROJECT: "接收人不属于该项目，请检查收件人列表",

  // Status errors
  MESSAGE_STATUS_NOT_DRAFT: "只能编辑草稿状态的消息",
  MESSAGE_STATUS_INVALID: "消息状态无效",
  PROJECT_DELETED: "项目已删除",
  SMS_SIGNATURE_DELETED: "短信签名已删除",
  PROVIDER_DELETED: "服务提供商已删除",

  // Send errors
  NO_PROVIDER_FOUND: "未找到可用的服务提供商，请检查渠道配置",
  NO_RECIPIENT_FOUND: "未找到有效的接收人，请检查收件人设置",
  NO_DELIVERY_RECORD_CREATED:
    "无法创建发送记录，请检查渠道配置和收件人联系方式",
  APPPUSH_RECIPIENT_INVALID:
    "接收人无法接收App推送通知，请确保用户已注册设备且配置了推送服务",
  APPPUSH_RECIPIENT_INVALID_RECIPIENT:
    "收件人无法接收App推送通知。可能原因：收件人没有注册设备、设备缺少平台信息或没有支持该平台的服务提供商",
  QUEUE_OPERATION_FAILED: "消息队列操作失败，请稍后重试",
  SMS_SEND_FAILED: "短信发送失败",
  EMAIL_SEND_FAILED: "邮件发送失败",

  // Other errors
  DUPLICATE: "数据重复",
  RECIPIENT_MISSING_CONTACT_INFO: "接收人缺少必要的联系方式（手机号或邮箱）",
};
export const supplierErrCodes: Record<string, string> = {
  DUPLICATE_NAME: "供应商名不可重复",
};
export const materialErrCodes: Record<string, string> = {
  DUPLICATE_CODE: "物料号不可重复",
  MATERIAL_CODE_OVER_LIMIT: "物料号已超过9999",
};

export const figurineCardErrCodes: Record<string, string> = {
  DUPLICATE_CODE: "F卡code已存在,请使用其他code",
  FIGURINE_CARD_CODE_INVALID_CODE: "F卡code格式错误",
  FIGURINE_CARD_NOT_FOUND_SEARCH_CRITERIA: "F卡code不存在",
  USER_NOT_FOUND_U_ID: "用户不存在，请检查后重新输入",
  FIGURINE_NOT_FOUND_FIGURINE_ID: "未找到该小塑像",
};

export const generalFigurineCardErrCodes: Record<string, string> = {
  FIGURINE_NOT_FOUND_FIGURINE_ID: "未找到该小塑像",
};

export const campaignErrCodes: Record<string, string> = {
  DUPLICATE_NAME: "促销名不可重复",
  PLAN_NOT_FOUND_PLAN_ID: "套餐已被删除，请重新选择",
};

export const generalCampaignErrCodes: Record<string, string> = {
  DUPLICATE_NAME: "促销名不可重复",
  PLAN_NOT_FOUND_PLAN_ID: "套餐已被删除，请重新选择",
};

export const deviceGiftCardErrCodes: Record<string, string> = {
  DEVICE_GIFT_CARD_NOT_FOUND_CODE: "设备礼品卡不存在",
  DEVICE_GIFT_CARD_EXPIRED_CODE: "礼品卡/促销已过期",
  DEVICE_GIFT_CARD_ALREADY_USED_CODE: "该礼品卡已兑换过，不可重复兑换",
  REDEEMABLE_VIRTUAL_DEVICE_NOT_FOUND_UID:
    "该用户的所有设备已兑换过礼品卡，不可重复兑换",
  PLAN_NOT_FOUND_CAMPAIGN_ID: "促销的套餐已被删除，请重新选择",
  USER_NOT_FOUND_U_ID: "用户不存在，请检查后重新输入",
  DUPLICATE_CODE: "code已存在，请重新输入",
  CAMPAIGN_NOT_FOUND_CAMPAIGN_ID: "促销活动不存在",
};

export const deviceGenRecordErrCodes: Record<string, string> = {
  PARTNER_MISMATCH: "设备系列、制造商和销售渠道不属于同一合作伙伴",
  DEVICE_SERIES_NOT_FOUND: "设备系列不存在",
  DEVICE_MANUFACTURE_NOT_FOUND: "制造商不存在",
  DEVICE_SELLER_NOT_FOUND: "销售渠道不存在",
};

export const giftCardErrCodes: Record<string, string> = {
  GIFT_CARD_NOT_FOUND: "通用礼品卡不存在",
  GIFT_CARD_NOT_FOUND_CODE: "通用礼品卡不存在",
  GIFT_CARD_EXPIRED_CODE: "礼品卡/促销已过期",
  GIFT_CARD_ALREADY_USED_CODE: "该礼品卡已兑换过，不可重复兑换",
  USER_NOT_FOUND_UID: "用户不存在，请检查后重新输入",
  DUPLICATE_CODE: "code已存在，请重新输入",
  GENERAL_CAMPAIGN_NOT_FOUND: "通用促销不存在",
  DEVICE_SELLER_NOT_FOUND: "销售渠道不存在",
  DEVICE_MFR_NOT_FOUND: "制造商不存在",
  GIFT_CARD_INACTIVE_CODE: "该礼品卡已被禁用",
  PLAN_NOT_FOUND_GENERAL_CAMPAIGN_ID: "促销的套餐已被删除，请重新选择",
};

export const projectErrCodes: Record<string, string> = {
  DUPLICATE_KEY: "项目KEY不可重复，请重新输入",
};

export const gearErrCodes: Record<string, string> = {
  DUPLICATE_PROJECT_ID_EID: "EID不可重复，请重新输入",
  DUPLICATE_PROJECT_ID_SN: "SN不可重复，请重新输入",
  PROJECT_NOT_FOUND: "该项目不存在",
  DUPLICATE: "session已存在",
};

export const deviceSeriesErrCodes: Record<string, string> = {
  DUPLICATE_SERIES_NAME_BU: "设备系列名和商业单位BU组合已存在",
};

export const redeemDeviceGiftCardErrCodes: Record<string, string> = {
  ...deviceGiftCardErrCodes,
  PLAN_NOT_FOUND_PLAN_ID: "缺少对应的套餐，促销卡当前不可兑换",
};

export const redeemGiftCardErrCodes: Record<string, string> = {
  ...giftCardErrCodes,
  PLAN_NOT_FOUND_PLAN_ID: "缺少对应的套餐，促销卡当前不可兑换",
};

export const albumErrCodes: Record<string, string> = {
  ALBUM_NOT_FOUND: "该专辑不存在或已被删除",
};

export const createDgcGenRecordErrCodes: Record<string, string> = {
  CAMPAIGN_NOT_FOUND_CAMPAIGN_ID: "促销活动不存在",
  PLAN_NOT_FOUND_CAMPAIGN_ID: "促销的套餐已被删除，请重新选择",
};

export const createGicGenRecordErrCodes: Record<string, string> = {
  GENERAL_CAMPAIGN_NOT_FOUND_GENERAL_CAMPAIGN_ID: "促销活动不存在",
  PLAN_NOT_FOUND_GENERAL_CAMPAIGN_ID: "促销的套餐已被删除，请重新选择",
};

export const presetPromptErrCodes: Record<string, string> = {
  PRESET_PROMPT_NOT_FOUND: "预设提示词不存在",
};

export const tagErrCodes: Record<string, string> = {
  DUPLICATE_NAME: "标签名不可重复",
};

export const tunedLlmErrCodes: Record<string, string> = {
  TUNED_LLM_IN_USE:
    "无法删除：有角色或聊天主题正在使用该预训练大模型（作为模型或备用模型）",
  DUPLICATE_KEY: "预训练大模型KEY已存在，请重新输入",
};

export const ttsModelErrCodes: Record<string, string> = {
  TTS_MODEL_IN_USE: "无法删除：有声音正在使用该声音模型（作为模型或备用模型）",
};

export const achievementTypeErrCodes: Record<string, string> = {
  ACHIEVEMENT_TYPE_IN_USE: "该成就分类下已有成就，无法删除",
};

export const seriesErrCodes: Record<string, string> = {
  DUPLICATE_SERIES_CODE: "设备系列编号不可重复",
};

export const uftErrCodes: Record<string, string> = {
  USER_FIGURINE_TOKEN_LOCKED: "当前时间<可转移时间，不可进行转移",
  USER_FIGURINE_TOKEN_TRANSFERRING: "当前已有目标转移用户，不可进行转移",
  USER_FIGURINE_TOKEN_NOT_FOUND: "UFT 不存在",
  USER_FIGURINE_TOKEN_TRANSFER_FORBIDDEN: "不可转移给自己",
  USER_FIGURINE_TOKEN_NOT_TRANSFERRING: "UFT 非转移状态",
  USER_FIGURINE_TOKEN_WITHDRAW_UNABLE: "无法撤回转移",
  USER_NOT_FOUND: "目标用户不存在",
};

export const firmwareErrCodes: Record<string, string> = {
  DUPLICATE_DEPOT_VERSION: "仓库+版本不可重复，请重新输入。",
};
