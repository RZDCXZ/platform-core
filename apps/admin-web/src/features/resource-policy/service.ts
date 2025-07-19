import type { ResourcePolicy as BaseResourcePolicy } from '@haivivi/portal-sdk-ts-fetch';

import { portalClient } from 'src/lib/sdk';
import { IResponsePaginated } from 'src/types/actions';

import { toResourcePolicy } from './dto';
import { CreateResourcePolicyDto, ListResourcePolicyQuery, ResourcePolicy, UpdateResourcePolicyDto } from './types';

/**
 * 列出访问策略
 * @param query - 查询条件
 * @returns 访问策略列表
 */
export async function listResourcePolicys(
  query: ListResourcePolicyQuery = {}
): Promise<IResponsePaginated<ResourcePolicy>> {
  const { limit = 10, offset = 0, sort, ...filter } = query;
  const res = await portalClient.get<BaseResourcePolicy[]>({
    url: '/resource-policies',
    query: {
      _limit: limit,
      _offset: offset,
      _sort: sort,
      ...filter,
    },
  });
  const _total = res.response.headers.get('x-total-count');
  const data = res.data as BaseResourcePolicy[];
  return {
    result: data.map(toResourcePolicy),
    total: _total !== null ? Number(_total) : 0,
  };
}

/**
 * 创建访问策略
 * @param dto - 访问策略属性
 */
export async function createResourcePolicy(dto: CreateResourcePolicyDto): Promise<ResourcePolicy> {
  try {
    const res = await portalClient.post<BaseResourcePolicy>({
      url: `/resource-policies`,
      body: dto as unknown as Record<string, unknown>,
    });
    return toResourcePolicy(res.data);
  } catch (error) {
    console.error('Failed to create resourcePolicy:', error);
    throw error;
  }
}

/**
 * 删除访问策略
 * @param id - ID
 */
export async function deleteResourcePolicy(id: string): Promise<void> {
  try {
    await portalClient.delete({
      url: `/resource-policies/${id}`,
      path: {
        id: id,
      },
    });
    console.log(`ResourcePolicy with ID ${id} deleted successfully.`);
  } catch (error) {
    console.error('Failed to delete resourcePolicy:', error);
    throw error;
  }
}

/**
 * 更新访问策略
 * @param id - ID
 * @param dto - 访问策略属性
 */
export async function updateResourcePolicy(id: string, dto: UpdateResourcePolicyDto): Promise<ResourcePolicy> {
  try {
    const res = await portalClient.patch<BaseResourcePolicy>({
      url: `/resource-policies/${id}`,
      path: {
        id,
      },
      body: dto as Record<string, unknown>,
    });
    return toResourcePolicy(res.data);
  } catch (error) {
    console.error('Failed to update resourcePolicy:', error);
    throw error;
  }
}

/**
 * 获取访问策略详情
 * @param id - ID
 * @returns 访问策略详情
 */
export async function getResourcePolicy(id: string): Promise<ResourcePolicy | undefined> {
  const res = await portalClient.get<BaseResourcePolicy>({
    url: `/resource-policies/${id}`,
    path: {
      id,
    },
  });
  return toResourcePolicy(res.data);
}

/**
 * 同步访问策略
 * @param id - ID
 */
export async function syncResourcePolicy(id: string): Promise<void> {
  try {
    await portalClient.post({
      url: `/resource-policies/${id}/@sync`,
      path: {
        resourcePolicyId: id,
      },
    });
    console.log(`ResourcePolicy with ID ${id} sync successfully.`);
  } catch (error) {
    console.error('Failed to sync resourcePolicy:', error);
    throw error;
  }
}

export const resourcePolicyApiErrorMap: { [key: string]: { [key: string]: string } } = {
  DEVICE_SERIES_NOT_FOUND: { resource: '设备系列资源不存在' },
  PRODUCT_NOT_FOUND: { resource: '产品资源不存在' },
  RESELLER_NOT_FOUND: { resource: '经销商资源不存在' },
  CHARACTER_NOT_FOUND: { resource: '角色资源不存在' },
  PARTNER_NOT_FOUND: { scope: '输入的合作伙伴不存在' },
  DUPLICATE: {
    scopeLevel: '已存在相同的范围',
    scope: '已存在相同的范围',
    resource: '已存在相同的资源',
    resourceType: '已存在相同的资源',
  },
};
