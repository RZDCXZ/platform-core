import type { Subscription } from "../payments";

export interface ListDeviceGiftCardsQuery {
  _limit?: number;
  _offset?: number;
  _sort?: "createAt" | "-createAt" | "updateAt" | "-updateAt";
  _count?: boolean;
  campaignId?: string;
  code?: string;
  expireAt_gt?: Date;
  expireAt_gte?: Date;
  expireAt_lt?: Date;
  expireAt_lte?: Date;
  genRecordId?: string;
  orderId?: string;
  sn?: string;
  sn_exists?: boolean;
  tags?: string[];
  uid?: string;
  useAt_gt?: Date;
  useAt_gte?: Date;
  useAt_lt?: Date;
  useAt_lte?: Date;
  userScope?: string;
  virtualDeviceId?: string;
}

export interface FreePlanDoc {
  id: string;
  quantity: number;
}

export interface Campaign {
  gtmLabels?: string[];
  name: string;
  expireAt: Date;
  freePlan: FreePlanDoc;
  id: string;
  createAt?: Date;
  updateAt?: Date;
  createBy?: string;
  updateBy?: string;
}

export type Gender = "MALE" | "FEMALE" | "UNKNOWN";

export interface Child {
  gender?: Gender;
  calcGender?: Gender;
  name?: string;
  calcAge?: number;
  birthday?: Date;
  relationship?: string;
}

export type FamilyMemberRelationship =
  | "MOM"
  | "DAD"
  | "GRANDMA"
  | "GRANDPA"
  | "UNCLE"
  | "AUNTIE"
  | "SISTER"
  | "BROTHER"
  | "OTHER";

export interface VdFamilyMember {
  relationship?: FamilyMemberRelationship;
  phone?: string;
  email?: string;
  uid: string;
  joinAt: Date;
  lastVisitAt: Date;
  id: string;
  createAt?: Date;
  updateAt?: Date;
  createBy?: string;
  updateBy?: string;
}

export interface MITheory {
  linguistic: number;
  logical: number;
  spatial: number;
  kinesthetic: number;
  musical: number;
  interpersonal: number;
  introspective: number;
  naturalistic: number;
  existential: number;
  calculationState?: string;
}

export interface JungTheory {
  extraThinking: number;
  introThinking: number;
  extraFeeling: number;
  introFeeling: number;
  extraSensing: number;
  introSensing: number;
  extraIntuition: number;
  introIntuition: number;
  calculationState?: string;
}

export interface Epithet {
  title?: string;
  description?: string;
  calculationState?: string;
}

export interface PresetPrompt {
  title: string;
  prompt: string;
  icon?: string;
  displayOrder?: number;
  id: string;
  createAt?: Date;
  updateAt?: Date;
  createBy?: string;
  updateBy?: string;
}

export interface VirtualDevice {
  gender?: Gender;
  uid: string;
  userScope?: string;
  avatar?: string;
  bindAt?: Date;
  characterId?: string;
  child?: Child;
  familyMembers?: VdFamilyMember[];
  miTheory?: MITheory;
  jungTheory?: JungTheory;
  epithet?: Epithet;
  name?: string;
  presetPrompts: PresetPrompt[];
  prompt?: string;
  story?: string;
  voiceId?: string;
  gearId?: string;
  deviceSn?: string;
  lastUsedAt?: Date;
  chatMilliSec?: number;
  chatCount?: number;
  chatTopicId?: string;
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

export interface PlanChannelItem {
  channel: PlanChannel;
  config: string;
}

export type OrderStatus = "CREATED" | "UNPAID" | "COMPLETED" | "CANCELLED";

export type PlanType = "ONE_TIME" | "SUBSCRIPTION";

export type PlanPeriod = "MONTH" | "QUARTER" | "YEAR";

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

export interface DeviceGiftCard {
  campaign: Campaign;
  code: string;
  expireAt: Date;
  tags?: string[];
  useAt?: Date;
  uid?: string;
  userScope?: string;
  sn?: string;
  virtualDevice: VirtualDevice;
  orders?: Order[];
  genRecordId?: string;
  subscription?: Subscription; // 后端配置了 autopopulate，返回对象
  id: string;
  createAt?: Date;
  updateAt?: Date;
  createBy?: string;
  updateBy?: string;
}

export interface GetDeviceGiftCardData {
  path: {
    searchCriteria: string;
  };
}

export interface CreateDeviceGiftCardDto {
  code: string;
  campaignId: string;
  tags?: string[];
}

export interface UpdateDeviceGiftCardDto {
    expireAt?: Date;
    code?: string;
    tags?: Array<(string)>;
    campaignId?: string;
};
