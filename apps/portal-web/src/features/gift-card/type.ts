import { GeneralCampaign } from "../general-campaign";
import { Order } from "../order";
import { Subscription } from "../subscription";

export enum GiftCardCreateType {
  // 单个创建
  SINGLE = "SINGLE",
  // 批量创建
  BATCH = "BATCH",
}
export interface ListGiftCardsQuery {
  count?: boolean;
  limit?: number;
  offset?: number;
  sort?: "createAt" | "-createAt" | "updateAt" | "-updateAt";
  code?: string;
  createAt_gt?: Date;
  createAt_gte?: Date;
  createAt_lt?: Date;
  createAt_lte?: Date;
  deviceMfrId?: Array<string>;
  deviceSellerId?: Array<string>;
  expireAt_gt?: Date;
  expireAt_gte?: Date;
  expireAt_lt?: Date;
  expireAt_lte?: Date;
  generalCampaignId?: string;
  genRecordId?: string;
  id?: Array<string>;
  isActive?: boolean;
  orderId?: string;
  tags?: Array<string>;
  uid?: string;
  updateAt_gt?: Date;
  updateAt_gte?: Date;
  updateAt_lt?: Date;
  updateAt_lte?: Date;
  useAt_gt?: Date;
  useAt_gte?: Date;
  useAt_lt?: Date;
  useAt_lte?: Date;
  userScope?: string;
  week?: string;
  withDeleted?: boolean;
  onlyDeleted?: boolean;
  deleteAt_gt?: Date;
  deleteAt_gte?: Date;
  deleteAt_lt?: Date;
  deleteAt_lte?: Date;
}

export interface CreateGiftCardDto {
  isActive: boolean;
  generalCampaignId: string;
  code: string;
  tags?: Array<string>;
  deviceSellerId: string;
  deviceMfrId: string;
  week: string;
}

export interface GiftCard {
  isActive: boolean;
  id: string;
  createAt?: Date;
  updateAt?: Date;
  createBy?: string;
  updateBy?: string;
  deleteAt?: Date;
  deleteBy?: string;
  generalCampaign: GeneralCampaign;
  deviceSellerId: string;
  deviceMfrId: string;
  week: string;
  code: string;
  expireAt: Date;
  tags?: Array<string>;
  useAt?: Date;
  uid?: string;
  userScope?: string;
  orders?: Array<Order>;
  genRecordId?: string;
  subscription?: Subscription;
  createType: GiftCardCreateType;
}

export interface UpdateGiftCardDto {
  isActive?: boolean;
  generalCampaignId?: string;
  expireAt?: Date;
  code?: string;
  tags?: Array<string>;
  deviceSellerId?: string;
  deviceMfrId?: string;
}
