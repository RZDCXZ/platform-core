import type { Reseller } from "@/features/reseller";
import type { StockTxn, StockTxnOutboundType } from "@/features/stock";

export type DeviceStatus =
  | "WAITING"
  | "SHIPPED"
  | "RETURNED"
  | "DESTROYED"
  | "UNSPECIFIED";
export type DeviceAbnormalState =
  | "NO_ABNORMAL"
  | "REFUNDED_NO_RECEIVED"
  | "REFUND_ONLY"
  | "ABNORMAL_SHIPPING"
  | "PENDING_SHIPMENT"
  | "IN_USE_AFTER_DESTRUCTION"
  | "ACTIVED_BEFORE_SHIPPING"
  | "ACTIVED_AFTER_DESTRUCTION";
export type DeviceStockStatus = "STOCK_OUT" | "IN_STOCK";
export interface DeviceMfr {
  mfrName: string;
  mfrNo: number;
  id: string;
  createAt?: Date;
  updateAt?: Date;
  createBy?: string;
  updateBy?: string;
}
export interface DeviceSeller {
  sellerName: string;
  sellerNo: number;
  id: string;
  createAt?: Date;
  updateAt?: Date;
  createBy?: string;
  updateBy?: string;
}
export interface DeviceSeries {
  seriesName: string;
  seriesNo: number;
  bu: string;
  id: string;
  createAt?: Date;
  updateAt?: Date;
  createBy?: string;
  updateBy?: string;
}

export interface StockState {
  status: DeviceStockStatus;
  outboundType?: StockTxnOutboundType;
  lastStockTxn: StockTxn;
  reseller?: Reseller;
  notes?: string;
  createAt?: Date;
  updateAt?: Date;
}
export interface Device {
  status: DeviceStatus;
  abnormalStates?: DeviceAbnormalState[];
  eid: string;
  name: string;
  sn: string;
  sku: string;
  mfr?: DeviceMfr;
  mfrWeek?: string;
  seller?: DeviceSeller;
  series?: DeviceSeries;
  statUpdDesc?: string;
  activateAt?: Date;
  activateCity?: string;
  activateIp?: string;
  lastSeenAt?: Date;
  lastSeenIp?: string;
  destroyAt?: Date;
  genRecordId?: string;
  guaranteeDays?: number;
  stockState?: StockState;
  statusUpdateAt?: Date;
  salesOrderNo?: string[];
  id: string;
  createAt?: Date;
  updateAt?: Date;
}

export interface ListDeviceQuery {
  limit?: number;
  offset?: number;
  sort?:
    | "createAt"
    | "-createAt"
    | "updateAt"
    | "-updateAt"
    | "lastSeeAt"
    | "-lastSeeAt"
    | "stockState.updateAt"
    | "-stockState.updateAt";
  activateAt_gt?: Date;
  activateAt_gte?: Date;
  activateAt_lt?: Date;
  activateAt_lte?: Date;
  activateCity?: string;
  eid?: string[];
  abnormalStates?: DeviceAbnormalState[];
  mfrWeek?: string[];
  genRecordId?: string;
  guaranteeDays?: number;
  id?: string[];
  mfrId?: string[];
  name?: string;
  name_like?: string;
  salesOrderNo?: string[];
  sellerId?: string[];
  seriesId?: string[];
  sku?: string[];
  sn?: string[];
  status?: DeviceStatus[];
  "stockState.outboundType"?: StockTxnOutboundType;
  "stockState.reseller"?: string[];
  "stockState.status"?: DeviceStockStatus[];
  "stockState.updateAt"?: Date;
  "stockState.updateAt_gt"?: Date;
  "stockState.updateAt_gte"?: Date;
  "stockState.updateAt_lt"?: Date;
  "stockState.updateAt_lte"?: Date;
  uid?: string[];
}

export interface DeviceAbnormalStateItem {
  color: string;
  uiType: "tag" | "text";
  value: DeviceAbnormalState;
  text: string;
}

export interface DeviceStatusUiItem {
  value: DeviceStatus;
  text: string;
  actionText: string;
  actions: DeviceStatus[];
  icon: string;
}
export interface DeviceStockStatusUiItem {
  value: DeviceStockStatus;
  text: string;
  icon: string;
  actionText: string;
}
