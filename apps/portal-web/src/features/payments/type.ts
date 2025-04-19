export type PlanChannel =
  | 'APP_STORE'
  | 'WECHAT'
  | 'ALIPAY'
  | 'TEST'
  | 'DISCOUNT_ORDER_TICKET'
  | 'DEVICE_GIFT_CARD'
  | 'DEVICE_FIRST_BIND';

export interface ListPaymentsQuery {
  _limit?: number;
  _offset?: number;
  _sort?: 'createAt' | '-createAt' | 'updateAt' | '-updateAt';
  channel?: PlanChannel;
  externalId?: string;
  orderCreateAt_gt?: Date;
  orderCreateAt_gte?: Date;
  orderCreateAt_lt?: Date;
  orderCreateAt_lte?: Date;
  orderId?: string;
  planId?: string;
  purchaseAt_gt?: Date;
  purchaseAt_gte?: Date;
  purchaseAt_lt?: Date;
  purchaseAt_lte?: Date;
  subscriptionCreateAt_gt?: Date;
  subscriptionCreateAt_gte?: Date;
  subscriptionCreateAt_lt?: Date;
  subscriptionCreateAt_lte?: Date;
  subscriptionId?: string;
  txn?: string;
  uid?: string;
  userScope?: string;
}

export interface PlanChannelItem {
  channel: PlanChannel;
  config: string;
}
export type PlanPeriod = 'MONTH' | 'QUARTER' | 'YEAR';
export type PlanType = 'ONE_TIME' | 'SUBSCRIPTION';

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

export interface Subscription {
  status: SubscriptionStatus;
  channel: PlanChannel;
  uid: string;
  userScope?: string;
  plan: Plan;
  nextRenewAt?: Date;
  renewCount?: number;
  maximumRenewCount?: number;
  paidTotal?: string;
  description?: string;
  externalId?: string;
  id: string;
  createAt?: Date;
  updateAt?: Date;
  createBy?: string;
  updateBy?: string;
}
export type SubscriptionStatus = 'CREATED' | 'VALID' | 'CANCELLED';

export type OrderStatus = 'CREATED' | 'UNPAID' | 'COMPLETED' | 'CANCELLED';

export interface Order {
  channel: PlanChannel;
  status: OrderStatus;
  uid: string;
  userScope?: string;
  plan: Plan;
  purchaseAt?: Date;
  externalId?: string;
  description?: string;
  planId: string;
  id: string;
  createAt?: Date;
  updateAt?: Date;
  createBy?: string;
  updateBy?: string;
}

export interface Payment {
  channel?: PlanChannel;
  uid: string;
  userScope?: string;
  subscription?: Subscription;
  order?: Order;
  planId: string;
  data?: string;
  orderCreateAt?: Date;
  subscriptionCreateAt?: Date;
  txn: string;
  externalId: string;
  purchaseAt: Date;
  amount: string;
  receiptAt?: Date;
  id: string;
  createAt?: Date;
  updateAt?: Date;
  createBy?: string;
  updateBy?: string;
}

export interface ListPaymentsResponse {
  data: Payment[];
}
