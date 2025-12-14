import { ListPlansRequest, PlanChannel, PlanPeriod, PlanType } from "@haivivi/pal-sdk-ts";

import { useQuery } from "src/lib/react-api";
import { pal } from "src/services";

/**
 * 获取套餐列表
 * @param req 套餐列表请求参数
 * @returns [state, listPlans]
 */
export const usePlanList = (req: ListPlansRequest = {}) => {
  const [state, listPlans] = useQuery(pal.listPlans, req);
  return [state, listPlans] as const;
};

export const usePlan = (planId: string) => {
  const [state, getPlan] = useQuery(pal.getPlan, { planId });
  return [state, getPlan] as const;
};

/**
 * 套餐支付渠道
 */
export const planChannelUiList = [
  { value: PlanChannel.APP_STORE, text: "App Store", configIntro: "Product ID" },
  { value: PlanChannel.WECHAT, text: "微信", configIntro: "商品ID" },
  { value: PlanChannel.ALIPAY, text: "支付宝", configIntro: "商品ID" },
  { value: PlanChannel.TEST, text: "测试渠道", configIntro: "商品ID" },
  { value: PlanChannel.DISCOUNT_ORDER_TICKET, text: "赠送订单", configIntro: "商品ID" },
  { value: PlanChannel.DEVICE_FIRST_BIND, text: "首绑套餐", configIntro: "商品ID" },
  { value: PlanChannel.DEVICE_GIFT_CARD, text: "设备礼品卡促销", configIntro: "商品ID" },
  { value: PlanChannel.GIFT_CARD, text: "通用礼品卡", configIntro: "商品ID" },
];
export const toPlanChannelText = (channel: PlanChannel) =>
  planChannelUiList.find((item) => item.value === channel)?.text;

/**
 * 套餐时长
 */
export const planPeriodUiList = [
  { value: PlanPeriod.MONTH, text: "按月" },
  { value: PlanPeriod.QUARTER, text: "按季" },
  { value: PlanPeriod.YEAR, text: "按年" },
];
export const toPlanPeriodText = (period: PlanPeriod) => planPeriodUiList.find((item) => item.value === period)?.text;

/**
 * 套餐类型
 */
export const planTypeUiList = [
  { value: PlanType.ONE_TIME, text: "单次" },
  { value: PlanType.SUBSCRIPTION, text: "订阅" },
];
export const toPlanTypeText = (type: PlanType) => planTypeUiList.find((item) => item.value === type)?.text;
