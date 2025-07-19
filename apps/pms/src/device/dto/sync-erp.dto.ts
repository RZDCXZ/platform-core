import { OutboundType } from "@haivivi/portal-sdk-ts-fetch";
import { IsMongoId, IsNotEmpty } from "class-validator";

import { DeviceStatus, DeviceStockStatus } from "../entities/device.entity";

export type OutboundData = {
  sn: string;
  status: DeviceStatus.SHIPPED;
  stockStateStatus: DeviceStockStatus.STOCK_OUT;
  outboundType: OutboundType;
  reseller: string;
  salesOrderNo: string[];
};

export type InBoundData = {
  sn: string;
  status: DeviceStatus.RETURNED | DeviceStatus.WAITING | DeviceStatus.DESTROYED;
  stockStateStatus: DeviceStockStatus.IN_STOCK;
};

export class SyncErpDto {
  /**
   * ERP同步记录id
   */
  @IsNotEmpty()
  @IsMongoId()
  erpSyncRecordId: string;
}
