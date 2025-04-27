import { Resource as BaseResource } from '@haivivi/portal-sdk-ts-fetch';

import { portalClient } from 'src/lib/sdk';
import { IResponsePaginated } from 'src/types/actions';

import { toResource } from './dto';
import { CreateResourceDto, ListResourceQuery, Resource, UpdateResourceDto } from './types';

/**
 * 列出资源管理
 * @param query - 查询条件
 * @returns 资源管理列表
 */
export async function listResource(query: ListResourceQuery = {}): Promise<IResponsePaginated<Resource>> {
  const { limit = 10, offset = 0, sort, ...filter } = query;
  const res = await portalClient.get<BaseResource[]>({
    url: '/resources',
    query: {
      _limit: limit,
      _offset: offset,
      _sort: sort,
      ...filter,
    },
  });
  const _total = res.response.headers.get('x-total-count');
  const data = res.data as BaseResource[];
  return {
    result: data.map(toResource),
    total: _total !== null ? Number(_total) : 0,
  };
}

/**
 * 创建资源管理
 * @param dto - 资源管理属性
 */
export async function createResource(dto: CreateResourceDto): Promise<Resource> {
  try {
    const res = await portalClient.post<BaseResource>({
      url: `/resources`,
      body: dto as unknown as Record<string, unknown>,
    });
    return toResource(res.data);
  } catch (error) {
    console.error('Failed to create resource:', error);
    throw error;
  }
}

/**
 * 删除资源管理
 * @param id - ID
 */
export async function deleteResource(id: string): Promise<void> {
  try {
    await portalClient.delete({
      url: `/resources/${id}`,
      path: {
        resourceId: id,
      },
    });
    console.log(`Resource with ID ${id} deleted successfully.`);
  } catch (error) {
    console.error('Failed to delete resource:', error);
    throw error;
  }
}

// /**
//  * 更新资源管理
//  * @param id - ID
//  * @param dto - 资源管理属性
//  */
export async function updateResource(id: string, dto: UpdateResourceDto): Promise<Resource> {
  try {
    const res = await portalClient.patch<BaseResource>({
      url: `/resources/${id}`,
      path: {
        resourceId: id,
      },
      body: dto as Record<string, unknown>,
    });
    return toResource(res.data);
  } catch (error) {
    console.error('Failed to update resource:', error);
    throw error;
  }
}

/**
 * 获取资源管理详情
 * @param id - ID
 * @returns 资源管理详情
 */
export async function getResource(id: string): Promise<Resource | undefined> {
  const res = await portalClient.get<BaseResource>({
    url: `/resources/${id}`,
    path: {
      resourceId: id,
    },
  });
  return toResource(res.data);
}
export const apiErrorMap: { [key: string]: { [key: string]: string } } = {
  RESOURCE_LABEL_NOT_FOUND: {
    labelIds: '标签不存在',
  },
  DUPLICATE: {
    key: '资源KEY 已存在',
  },
};
