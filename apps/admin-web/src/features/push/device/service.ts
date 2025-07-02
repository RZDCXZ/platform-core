import { Device } from '@haivivi/push-sdk-ts-fetch';

import { pushClient } from 'src/lib/sdk';
import { IResponsePaginated } from 'src/types/actions';

import { toDevice } from './dto';
import { CreateDeviceDto, ListDeviceQuery, PushDevice, UpdateDeviceDto } from './types';

/**
 * 列出设备
 * @param query - 查询条件
 * @returns 设备列表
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
 * 创建设备
 * @param dto - 设备属性
 */
export async function createPushDevice(dto: CreateDeviceDto): Promise<PushDevice> {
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
 * 恢复删除设备
 * @param id - ID
 */
export async function restoreDevice(id: string): Promise<void> {
  try {
    await pushClient.post({
      url: `/devices/${id}/@restore`,
      path: {
        deviceId: id,
      },
    });
    console.log(`Device with ID ${id} restore successfully.`);
  } catch (error) {
    console.error('Failed to delete Device:', error);
    throw error;
  }
}

/**
 * 更新设备
 * @param id - ID
 * @param dto - 设备属性
 */
export async function updateDevice(id: string, dto: UpdateDeviceDto): Promise<PushDevice> {
  try {
    const res = await pushClient.patch<Device>({
      url: `/devices/${id}`,
      path: {
        deviceId: id,
      },
      body: dto as Record<string, unknown>,
    });
    return toDevice(res.data);
  } catch (error) {
    console.error('Failed to update Device:', error);
    throw error;
  }
}
/**
 * 获取设备详情
 * @param id - ID
 * @returns 设备详情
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

export const apiErrorMap: { [key: string]: { [key: string]: string } } = {
  PROJECT_NOT_MATCH: {
    providerKey: '提供商与项目不匹配',
    projectKey: '提供商与项目不匹配',
    userId: '用户与项目不匹配',
  },
  PROVIDER_NOT_FOUND: {
    providerKey: '服务提供商未找到',
  },
  PROJECT_DELETED: {
    key: '所属项目已被删除',
  },
  VALIDATE_FAILED: {
    userId: '用户 ID 无效',
    code: '提供商 ID 无效',
  },
};
