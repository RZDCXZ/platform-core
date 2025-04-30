import { Device } from '@haivivi/push-sdk-ts-fetch';

import { pushClient } from 'src/lib/sdk';
import { IResponsePaginated } from 'src/types/actions';

import { toDevice } from './dto';
import { CreateDeviceDto, ListDeviceQuery, PushDevice } from './types';

/**
 * 列出项目
 * @param query - 查询条件
 * @returns 项目列表
 */
export async function listDevices(query: ListDeviceQuery = {}): Promise<IResponsePaginated<PushDevice>> {
  const { limit = 10, offset = 0, sort, ...filter } = query;
  const res = await pushClient.get<Device[]>({
    url: '/devices',
    query: {
      _limit: limit,
      _offset: offset,
      _sort: sort,
      ...filter,
    },
  });

  const _total = res.response.headers.get('x-total-count');
  const data = res.data as Device[];
  return {
    result: data.map(toDevice),
    total: _total !== null ? Number(_total) : 0,
  };
}

/**
 * 创建项目
 * @param dto - 项目属性
 */
export async function createPushDDevice(dto: CreateDeviceDto): Promise<PushDevice> {
  try {
    const res = await pushClient.post<Device>({
      url: `/devices`,
      body: dto as unknown as Record<string, unknown>,
    });
    return toDevice(res.data);
  } catch (error) {
    console.error('Failed to create device:', error);
    throw error;
  }
}

/**
 * 删除device
 * @param id - ID
 */
export async function deleteDevice(id: string): Promise<void> {
  try {
    await pushClient.delete({
      url: `/devices/${id}`,
      path: {
        deviceId: id,
      },
    });
    console.log(`Device with ID ${id} deleted successfully.`);
  } catch (error) {
    console.error('Failed to delete device:', error);
    throw error;
  }
}

/**
 * 获取设备详情
 * @param id - ID
 * @returns 项目详情
 */
export async function getDevice(id: string): Promise<PushDevice | undefined> {
  const res = await pushClient.get<Device>({
    url: `/devices/${id}`,
    path: {
      searchCriteria: id,
    },
  });
  return toDevice(res.data);
}

// export const apiErrorMap: { [key: string]: { [key: string]: string } } = {
//   DUPLICATE: {
//     projectKey: '投递记录 KEY 重复',
//   },
// };
