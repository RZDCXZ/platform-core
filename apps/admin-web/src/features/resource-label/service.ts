import { ResourceLabel as BaseResourceLabel } from '@haivivi/portal-sdk-ts-fetch';

import { portalClient } from 'src/lib/sdk';
import { IResponsePaginated } from 'src/types/actions';

import { toResourceLabel } from './dto';
import { CreateResourceLabelDto, ListResourceLabelQuery, ResourceLabel, UpdateResourceLabelDto } from './types';

/**
 * 列出标签管理
 * @param query - 查询条件
 * @returns 标签管理列表
 */
export async function listResourceLabel(
  query: ListResourceLabelQuery = {}
): Promise<IResponsePaginated<ResourceLabel>> {
  const { limit = 10, offset = 0, sort, ...filter } = query;
  const res = await portalClient.get<BaseResourceLabel[]>({
    url: '/resource-labels',
    query: {
      _limit: limit,
      _offset: offset,
      _sort: sort,
      ...filter,
    },
  });
  const _total = res.response.headers.get('x-total-count');
  const data = res.data as BaseResourceLabel[];
  return {
    result: data.map(toResourceLabel),
    total: _total !== null ? Number(_total) : 0,
  };
}

/**
 * 创建标签管理
 * @param dto - 标签管理属性
 */
export async function createResourceLabel(dto: CreateResourceLabelDto): Promise<ResourceLabel> {
  try {
    const res = await portalClient.post<BaseResourceLabel>({
      url: `/resource-labels`,
      body: dto as unknown as Record<string, unknown>,
    });
    return toResourceLabel(res.data);
  } catch (error) {
    console.error('Failed to create resource:', error);
    throw error;
  }
}

/**
 * 删除标签管理
 * @param id - ID
 */
export async function deleteResourceLabel(id: string): Promise<void> {
  try {
    await portalClient.delete({
      url: `/resource-labels/${id}`,
      path: {
        labelId: id,
      },
    });
    console.log(`Resource with ID ${id} deleted successfully.`);
  } catch (error) {
    console.error('Failed to delete resource:', error);
    throw error;
  }
}

// /**
//  * 更新标签管理
//  * @param id - ID
//  * @param dto - 标签管理属性
//  */
export async function updateResourceLabel(id: string, dto: UpdateResourceLabelDto): Promise<ResourceLabel> {
  try {
    const res = await portalClient.patch<BaseResourceLabel>({
      url: `/resource-labels/${id}`,
      path: {
        searchCriteria: id,
      },
      body: dto as Record<string, unknown>,
    });
    return toResourceLabel(res.data);
  } catch (error) {
    console.error('Failed to update resource:', error);
    throw error;
  }
}

/**
 * 获取标签管理详情
 * @param id - ID
 * @returns 标签管理详情
 */
export async function getResourceLabel(id: string): Promise<ResourceLabel | undefined> {
  const res = await portalClient.get<BaseResourceLabel>({
    url: `/resource-labels/${id}`,
    path: {
      searchCriteria: id,
    },
  });
  return toResourceLabel(res.data);
}
export const apiErrorMap: { [key: string]: { [key: string]: string } } = {
  DUPLICATE: {
    key: '标签KEY 已存在',
  },
};
