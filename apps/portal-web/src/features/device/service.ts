"use server";

import { pms } from "src/lib/sdk";

import type { IResponsePaginated } from "@/types/actions";

import { toDevice } from "./dto";

import type { Device, ListDeviceQuery } from "./type";
import type { Device as BaseDevice } from "@haivivi/pms-sdk-ts-fetch";

// 过滤空数组参数的辅助函数
const filterEmptyArrays = (
  obj: Record<string, unknown>
): Record<string, unknown> => {
  const filtered: Record<string, unknown> = {};

  Object.keys(obj).forEach((key) => {
    const value = obj[key];

    // 如果是数组且为空，则跳过
    if (Array.isArray(value) && value.length === 0) {
      return;
    }

    // 如果是字符串且为空字符串，也跳过
    if (typeof value === "string" && value.trim() === "") {
      return;
    }

    // 如果是 undefined 或 null，跳过
    if (value === undefined || value === null) {
      return;
    }

    filtered[key] = value;
  });

  return filtered;
};

export async function listDevice(
  query: ListDeviceQuery = {},
): Promise<IResponsePaginated<Device>> {
  const { limit = 20, offset = 0, sort, ...filter } = query;

  const res = await pms.listDevices({
    query: {
      _limit: limit,
      _offset: offset,
      _sort: sort,
      ...filter,
    },
  });
  const _total = res.response.headers.get("x-total-count");
  return {
    result: res.data.map(toDevice),
    total: _total !== null ? Number(_total) : 0,
  };
}

export async function searchDevice(
  query: ListDeviceQuery = {},
): Promise<IResponsePaginated<Device>> {
  const { limit = 20, offset = 0, sort, ...filter } = query;

  // 过滤掉空数组和其他空值
  const cleanedFilter = filterEmptyArrays(filter);

  const res = await pms.searchDevices({
    body: {
      _limit: limit,
      _offset: offset,
      _sort: sort,
      ...cleanedFilter,
    },
  });
  const _total = res.response.headers.get("x-total-count");
  return {
    result: res.data.map((item) => toDevice(item as BaseDevice)),
    total: _total !== null ? Number(_total) : 0,
  };
}

/**
 * 根据SN号获取设备信息
 */
export async function getDeviceBySn(sn: string) {
  const res = await pms.getDeviceBySn({
    body: {
      sn,
    },
  });
  return toDevice(res.data as BaseDevice);
}
