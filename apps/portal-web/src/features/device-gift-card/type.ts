import { Campaign } from "../campaign";
import { Order } from "../order";
import { Subscription } from "../subscription";
import { VirtualDevice } from "../virtual-devices";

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
