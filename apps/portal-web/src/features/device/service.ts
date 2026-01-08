"use server";

import { pms } from "src/lib/sdk";

import { settings } from "@/config/settings";
import { listProjectGears } from "@/features/aiot/gear";
import type { IResponsePaginated } from "@/types/actions";

import { toDevice } from "./dto";

import type { Device, ListDeviceQuery } from "./type";
import type { Device as BaseDevice } from "@haivivi/pms-sdk-ts-fetch";

// 过滤空数组参数的辅助函数
const filterEmptyArrays = (
  obj: Record<string, unknown>,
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

/**
 * 搜索设备并附加Gear激活IP信息
 * 通过SN关联AIoT Gear，用gear的firstSeenIp替换device的activateIp
 */
export async function searchDeviceWithGearInfo(
  query: ListDeviceQuery = {},
): Promise<IResponsePaginated<Device>> {
  // 1. 先从PMS获取设备列表
  const deviceResult = await searchDevice(query);

  // 2. 如果没有数据，直接返回
  if (deviceResult.result.length === 0) {
    return deviceResult;
  }

  // 3. 提取所有设备的SN（用于批量查询gear）
  const deviceSns = deviceResult.result
    .map((device) => device.sn)
    .filter(Boolean);

  // 4. 批量查询AIoT Gear信息
  if (deviceSns.length > 0) {
    try {
      const { gears } = await listProjectGears(`key:${settings.aiot.project.key}`, {
        sn: deviceSns,
        limit: deviceSns.length,
        count: false,
      });

      // 5. 建立 SN -> Gear 的映射
      const gearMap = new Map<string, (typeof gears)[0]>(
        gears.map((gear) => [gear.sn, gear]),
      );

      // 6. 合并数据：添加gear字段到device对象中
      const devicesWithGearIp = deviceResult.result.map((device) => {
        const gear = gearMap.get(device.sn);
        if (gear !== undefined) {
          return { ...device, gear };
        }
        return device;
      });

      return {
        result: devicesWithGearIp,
        total: deviceResult.total,
      };
    } catch (error) {
      // 如果查询gear失败，记录错误但返回原始数据
      console.error("Failed to fetch gear info:", error);
      return deviceResult;
    }
  }

  return deviceResult;
}
