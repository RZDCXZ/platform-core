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
  | "DEVICE_FIRST_BIND"
  | "GIFT_CARD";

export type PlanPeriod = "MONTH" | "QUARTER" | "YEAR";
export type PlanType = "ONE_TIME" | "SUBSCRIPTION";

export interface PlanChannelItem {
  channel: PlanChannel;
  config: string;
}

export interface ListPlansQuery {
  count?: boolean;
  limit?: number;
  offset?: number;
  sort?: "createAt" | "-createAt" | "updateAt" | "-updateAt";
  channels?: Array<string>;
  createAt_gt?: Date;
  createAt_gte?: Date;
  createAt_lt?: Date;
  createAt_lte?: Date;
  id?: Array<string>;
  name?: string;
  name_like?: string;
  period?: PlanPeriod;
  type?: PlanType;
  updateAt_gt?: Date;
  updateAt_gte?: Date;
  updateAt_lt?: Date;
  updateAt_lte?: Date;
}
export interface CreatePlanDto {
  name: string;
  channelItems: Array<PlanChannelItem>;
  type: PlanType;
  period: PlanPeriod;
  originalPrice?: string;
  discountPrice: string;
  firsttimePrice?: string;
  enableFirsttimePrice?: boolean;
}

export interface UpdatePlanDto {
  name?: string;
  channelItems?: Array<PlanChannelItem>;
  type?: PlanType;
  period?: PlanPeriod;
  originalPrice?: string;
  discountPrice?: string;
  firsttimePrice?: string;
  enableFirsttimePrice?: boolean;
}
