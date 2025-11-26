import { GeneralCampaign } from "../general-campaign";
import { Order } from "../order";
import { Subscription } from "../subscription";

export interface ListGiftCardsQuery {
  _limit?: number;
  _offset?: number;
  _sort?: "createAt" | "-createAt" | "updateAt" | "-updateAt";
  _count?: boolean;
  generalCampaignId?: string;
  code?: string;
  expireAt_gt?: Date;
  expireAt_gte?: Date;
  expireAt_lt?: Date;
  expireAt_lte?: Date;
  genRecordId?: string;
  orderId?: string;
  tags?: string[];
  uid?: string;
  useAt_gt?: Date;
  useAt_gte?: Date;
  useAt_lt?: Date;
  useAt_lte?: Date;
  userScope?: string;
}

export interface GiftCard {
  generalCampaign: GeneralCampaign;
  code: string;
  expireAt: Date;
  tags?: string[];
  useAt?: Date;
  uid?: string;
  userScope?: string;
  orders?: Order[];
  genRecordId?: string;
  subscription?: Subscription;
  id: string;
  createAt?: Date;
  updateAt?: Date;
  createBy?: string;
  updateBy?: string;
}
