import { Plan as BasePlan } from "@haivivi/pal-sdk-ts-fetch";

import { Plan, PlanChannel, PlanPeriod, PlanType } from "./type";

export const toPlan = (plan: BasePlan): Plan => {
  return {
    channels: plan.channels,
    type: plan.type,
    period: plan.period,
    name: plan.name,
    channelItems: plan.channelItems,
    originalPrice: plan.originalPrice,
    discountPrice: plan.discountPrice,
    firsttimePrice: plan.firsttimePrice,
    enableFirsttimePrice: plan.enableFirsttimePrice,
    id: plan.id,
    createAt: plan.createAt,
    updateAt: plan.updateAt,
    createBy: plan.createBy,
    updateBy: plan.updateBy,
  };
};

// 支付渠道选项
export const planChannelOptions: { label: string; value: PlanChannel }[] = [
  { label: "支付宝", value: "ALIPAY" },
  { label: "微信", value: "WECHAT" },
  { label: "App Store", value: "APP_STORE" },
  { label: "测试渠道", value: "TEST" },
  { label: "赠送订单", value: "DISCOUNT_ORDER_TICKET" },
  { label: "设备礼品卡促销", value: "DEVICE_GIFT_CARD" },
  { label: "首绑套餐", value: "DEVICE_FIRST_BIND" },
  { label: "通用礼品卡", value: "GIFT_CARD" },
];

// 套餐属性选项
export const planTypeOptions: { label: string; value: PlanType }[] = [
  { label: "单次", value: "ONE_TIME" },
  { label: "订阅", value: "SUBSCRIPTION" },
];

// 套餐时长选项
export const planPeriodOptions: { label: string; value: PlanPeriod }[] = [
  { label: "按月", value: "MONTH" },
  { label: "按季", value: "QUARTER" },
  { label: "按年", value: "YEAR" },
];

// 获取支付渠道文本
export function toPlanChannelText(channel: PlanChannel): string {
  return (
    planChannelOptions.find((option) => option.value === channel)?.label ||
    channel
  );
}

// 获取属性文本
export function toPlanTypeText(type: PlanType): string {
  return (
    planTypeOptions.find((option) => option.value === type)?.label ||
    type
  );
}

// 获取时长文本
export function toPlanPeriodText(period: PlanPeriod): string {
  return (
    planPeriodOptions.find((option) => option.value === period)?.label ||
    period
  );
}
