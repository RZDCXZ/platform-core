import type { Provider as BaseProvider } from '@haivivi/push-sdk-ts-fetch';

import { pushClient } from 'src/lib/sdk';
import { IResponsePaginated } from 'src/types/actions';

import { toProvider } from './dto';
import { CreateProviderDto, ListProviderQuery, Provider, UpdateProviderDto, UpdateProviderStatusDto } from './types';

/**
 * 列出提供商
 * @param query - 查询条件
 * @returns 提供商列表
 */
export async function listProviders(query: ListProviderQuery = {}): Promise<IResponsePaginated<Provider>> {
  const { limit = 10, offset = 0, sort, ...filter } = query;
  const res = await pushClient.get<BaseProvider[]>({
    url: '/providers',
    query: {
      _limit: limit,
      _offset: offset,
      _sort: sort,
      ...filter,
    },
  });
  const _total = res.response.headers.get('x-total-count');
  const data = res.data as BaseProvider[];
  return {
    result: data.map(toProvider),
    total: _total !== null ? Number(_total) : 0,
  };
}
/**
 * 创建提供商
 * @param dto - 提供商属性
 */
export async function createProvider(dto: CreateProviderDto): Promise<Provider> {
  try {
    const res = await pushClient.post<BaseProvider>({
      url: `/providers`,
      body: dto as unknown as Record<string, unknown>,
    });
    return toProvider(res.data);
  } catch (error) {
    console.error('Failed to create provider:', error);
    throw error;
  }
}

/**
 * 删除提供商
 * @param id - ID
 */
export async function deleteProvider(id: string): Promise<void> {
  try {
    await pushClient.delete({
      url: `/providers/${id}`,
      path: {
        providerId: id,
      },
    });
    console.log(`Provider with ID ${id} deleted successfully.`);
  } catch (error) {
    console.error('Failed to delete Provider:', error);
    throw error;
  }
}
/**
 * 恢复删除提供商
 * @param id - ID
 */
export async function restoreProvider(id: string): Promise<void> {
  try {
    await pushClient.post({
      url: `/providers/${id}/@restore`,
      path: {
        providerId: id,
      },
    });
    console.log(`Provider with ID ${id} restore successfully.`);
  } catch (error) {
    console.error('Failed to delete Provider:', error);
    throw error;
  }
}

/**
 * 更新提供商
 * @param id - ID
 * @param dto - 提供商属性
 */
export async function updateProvider(id: string, dto: UpdateProviderDto): Promise<Provider> {
  try {
    const res = await pushClient.patch<BaseProvider>({
      url: `/providers/${id}`,
      path: {
        providerId: id,
      },
      body: dto as Record<string, unknown>,
    });
    return toProvider(res.data);
  } catch (error) {
    console.error('Failed to update Provider:', error);
    throw error;
  }
}

/**
 * 获取提供商详情
 * @param id - ID
 * @returns 提供商详情
 */
export async function getProvider(id: string): Promise<Provider | undefined> {
  const res = await pushClient.get<BaseProvider>({
    url: `/providers/${id}`,
    path: {
      providerId: id,
    },
  });
  return toProvider(res.data);
}
/**
 * 更新提供商状态
 * @param id - ID
 */
export async function updateProviderStatus(id: string, dto: UpdateProviderStatusDto): Promise<Provider> {
  try {
    const res = await pushClient.patch<BaseProvider>({
      url: `/providers/${id}/status`,
      path: {
        providerId: id,
      },
      body: dto,
    });
    return toProvider(res.data);
  } catch (error) {
    throw error;
  }
}
export const apiErrorMap: { [key: string]: { [key: string]: string } } = {
  VALIDATE_FAILED: {
    'channelConfig.email.smtp.port': '端口号必须是数字',
    'channelConfig.email.templates': '模版 ID 映射必须是JSON格式',
  },
  PROJECT_DELETED: {
    projectId: '所属项目已被删除',
  },
};
