/**
 * 套餐属性
 */
export enum PlanType {
  /**
   * 单次
   */
  ONE_TIME = "ONE_TIME",
  /**
   * 订阅
   */
  SUBSCRIPTION = "SUBSCRIPTION",
}

/**
 * 套餐时长
 */
export enum PlanPeriod {
  /**
   * 按月
   */
  MONTH = "MONTH",
  /**
   * 按季
   */
  QUARTER = "QUARTER",
  /**
   * 按年
   */
  YEAR = "YEAR",
}

/**
 * 套餐支付渠道
 */
export enum PlanChannel {
  /**
   * App Store
   */
  APP_STORE = "APP_STORE",
  /**
   * 微信
   */
  WECHAT = "WECHAT",
  /**
   * 支付宝
   */
  ALIPAY = "ALIPAY",
  /**
   * 测试渠道
   */
  TEST = "TEST",
  /**
   * 赠送
   */
  DISCOUNT_ORDER_TICKET = "DISCOUNT_ORDER_TICKET",

  /**
   * 设备礼品卡促销
   */
  DEVICE_GIFT_CARD = "DEVICE_GIFT_CARD",

  /**
   * 设备首次绑定
   */
  DEVICE_FIRST_BIND = "DEVICE_FIRST_BIND",

  /**
   * 通用礼品卡促销
   */
  GIFT_CARD = "GIFT_CARD",
}
