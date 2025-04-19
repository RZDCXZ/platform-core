'use server';

import type { Device as BaseDevice } from '@haivivi/pms-sdk-ts-fetch';

import type { IResponsePaginated } from '@/types/actions';

import { pms } from 'src/lib/sdk';

import { toDevice } from './dto';
import type { Device, ListDeviceQuery } from './type';

export async function listDevice(
  query: ListDeviceQuery = {},
): Promise<IResponsePaginated<Device>> {
  const { limit = 10, offset = 0, sort, ...filter } = query;
  const res = await pms.listDevices({
    query: {
      _limit: limit,
      _offset: offset,
      _sort: sort,
      ...filter,
    },
  });
  const _total = res.response.headers.get('x-total-count');
  return {
    result: res.data.map(toDevice),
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
