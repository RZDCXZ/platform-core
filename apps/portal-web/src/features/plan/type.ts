export interface Plan {
  channels: PlanChannel[];
  type: PlanType;
  period: PlanPeriod;
  name: string;
  channelItems: PlanChannelItem[];
  originalPrice?: string;
  discountPrice: string;
  firsttimePrice?: string;
  enableFirsttimePrice?: boolean;
  id: string;
  createAt?: Date;
  updateAt?: Date;
  createBy?: string;
  updateBy?: string;
}

export type PlanChannel =
  | "APP_STORE"
  | "WECHAT"
  | "ALIPAY"
  | "TEST"
  | "DISCOUNT_ORDER_TICKET"
  | "DEVICE_GIFT_CARD"
  | "DEVICE_FIRST_BIND";

export type PlanPeriod = "MONTH" | "QUARTER" | "YEAR";
export type PlanType = "ONE_TIME" | "SUBSCRIPTION";

export interface PlanChannelItem {
  channel: PlanChannel;
  config: string;
}
