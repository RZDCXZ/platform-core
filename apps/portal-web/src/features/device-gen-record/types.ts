import { DeviceMfr } from "@/features/device-mfr";
import { DeviceSeller } from "@/features/device-seller";
import { DeviceSeries } from "@/features/device-series";

export type DeviceGenRecordStatus = "DOING" | "DONE" | "ERROR";
export type DeviceGenRecordType = "PRODUCTION" | "RESET";

export interface DeviceGenRecord {
  status?: DeviceGenRecordStatus;
  mfr: DeviceMfr;
  series: DeviceSeries;
  seller: DeviceSeller;
  mfrWeek: string;
  sku: string;
  quantity: number;
  genAt?: Date;
  id: string;
  createAt?: Date;
  updateAt?: Date;
  createBy?: string;
  updateBy?: string;
  guaranteeDays?: number;
  type: DeviceGenRecordType;
  description?: string;
}

export interface ListDeviceGenRecordsQuery {
  count?: boolean;
  limit?: number;
  offset?: number;
  sort?: "createAt" | "-createAt" | "updateAt" | "-updateAt";
  createAt_gt?: Date;
  createAt_gte?: Date;
  createAt_lt?: Date;
  createAt_lte?: Date;
  id?: string[];
  mfrId?: string[];
  sellerId?: string[];
  seriesId?: string[];
  sku?: string[];
  updateAt_gt?: Date;
  updateAt_gte?: Date;
  updateAt_lt?: Date;
  updateAt_lte?: Date;
  type?: DeviceGenRecordType;
  description_like?: string;
}

export interface CreateDeviceGenRecordData {
  seriesId: string;
  sellerId: string;
  mfrId: string;
  mfrWeek: string;
  sku: string;
  quantity: number;
  guaranteeDays?: number;
  type: DeviceGenRecordType;
  description?: string;
}
