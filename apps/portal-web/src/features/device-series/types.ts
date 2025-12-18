import { ShelfStatus } from "@/features/common/shelf";

import type { ResourcePolicy } from "src/features/resource-policy";

export interface DeviceSeries {
  seriesName: string;
  seriesNo: number;
  bu: string;
  id: string;
  createAt?: Date;
  updateAt?: Date;
}

export interface ListDeviceSeriesQuery {
  limit?: number;
  offset?: number;
  sort?: "createAt" | "-createAt" | "updateAt" | "-updateAt";
  bu?: string;
  id?: string[];
  seriesName?: string;
  seriesName_like?: string;
  seriesNo?: number[];
  count?: boolean;
}

export interface ListDeviceSeriesByPolicyQuery extends ListDeviceSeriesQuery {
  scope: string[];
}

export interface DeviceSeriesWithResourcePolicy extends DeviceSeries {
  resourcePolicy?: ResourcePolicy;
}

export interface ListDeviceSeriesWithResourcePolicyQuery
  extends ListDeviceSeriesQuery {
  scope?: string[];
  status?: ShelfStatus; // 上下架状态
}

export interface CreateDeviceSeriesDto {
  seriesName: string;
  bu: string;
}
export interface UpdateDeviceSeriesDto {
  seriesName?: string;
  bu?: string;
}
