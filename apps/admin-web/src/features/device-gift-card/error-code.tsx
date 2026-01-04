export const DeviceGiftCardApiErrorMap: { [key: string]: { [key: string]: string } } = {
  DEVICE_GIFT_CARD_NOT_FOUND: { code: "设备礼品卡不存在" },
  DEVICE_GIFT_CARD_EXPIRED: { code: "礼品卡/促销已过期" },
  DEVICE_GIFT_CARD_ALREADY_USED: { code: "该礼品卡已兑换过，不可重复兑换" },
  REDEEMABLE_VIRTUAL_DEVICE_NOT_FOUND: {
    uid: "该用户的所有设备已兑换过礼品卡，不可重复兑换",
  },
  PLAN_NOT_FOUND: { planId: "套餐不存在" },
};
