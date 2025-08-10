"use server";

import { pms } from "src/lib/sdk";

import type { IResponsePaginated } from "@/types/actions";

import { toDeviceGenRecord } from "./dto";

import type {
  DeviceGenRecord,
  ListDeviceGenRecordsQuery,
  CreateDeviceGenRecordData,
} from "./types";

/**
 * 列出制造商
 * @param query - 查询条件
 * @returns 制造商列表
 */
export async function listDeviceGenRecords(
  query: ListDeviceGenRecordsQuery = {},
): Promise<IResponsePaginated<DeviceGenRecord>> {
  const { limit = 20, offset = 0, sort, count, ...filter } = query;
  const res = await pms.listDeviceGenRecords({
    query: {
      _limit: limit,
      _offset: offset,
      _sort: sort,
      _count: count,
      ...filter,
    },
  });
  const _total = res.response.headers.get("x-total-count");
  return {
    result: res.data.map(toDeviceGenRecord),
    total: _total !== null ? Number(_total) : 0,
  };
}

/**
 * 创建设备生成记录
 * @param data - 创建设备生成记录数据
 * @returns 设备生成记录
 */
export async function createDeviceGenRecord(
  data: CreateDeviceGenRecordData,
): Promise<DeviceGenRecord> {
  const res = await pms.createDeviceGenRecord({
    body: data,
  });
  return toDeviceGenRecord(res.data);
}
