import { Partner as BasePartner } from '@haivivi/portal-sdk-ts-fetch';

import { portalClient } from 'src/lib/sdk';
import { IResponsePaginated } from 'src/types/actions';

import { toPartner } from './dto';
import { CreatePartnerDto, ListPartnerQuery, Partner, UpdatePartnerDto } from './types';

/**
 * 列出合作伙伴
 * @param query - 查询条件
 * @returns 合作伙伴列表
 */
export async function listPartners(query: ListPartnerQuery = {}): Promise<IResponsePaginated<Partner>> {
  const { limit = 10, offset = 0, sort, ...filter } = query;
  const res = await portalClient.get<BasePartner[]>({
    url: '/partners',
    query: {
      _limit: limit,
      _offset: offset,
      _sort: sort,
      ...filter,
    },
  });
  const _total = res.response.headers.get('x-total-count');
  const data = res.data as BasePartner[];
  return {
    result: data.map(toPartner),
    total: _total !== null ? Number(_total) : 0,
  };
}

/**
 * 创建合作伙伴
 * @param dto - 合作伙伴属性
 */
export async function createPartner(dto: CreatePartnerDto): Promise<Partner> {
  try {
    const res = await portalClient.post<BasePartner>({
      url: `/partners`,
      body: dto as unknown as Record<string, unknown>,
    });
    return toPartner(res.data);
  } catch (error) {
    console.error('Failed to create partner:', error);
    throw error;
  }
}

/**
 * 删除合作伙伴
 * @param id - ID
 */
export async function deletePartner(id: string): Promise<void> {
  try {
    await portalClient.delete({
      url: `/partners/${id}`,
      path: {
        searchCriteria: id,
      },
    });
    console.log(`Partner with ID ${id} deleted successfully.`);
  } catch (error) {
    console.error('Failed to delete partner:', error);
    throw error;
  }
}

// /**
//  * 更新合作伙伴
//  * @param id - ID
//  * @param dto - 合作伙伴属性
//  */
export async function updatePartner(id: string, dto: UpdatePartnerDto): Promise<Partner> {
  try {
    const res = await portalClient.patch<BasePartner>({
      url: `/partners/${id}`,
      path: {
        searchCriteria: id,
      },
      body: dto as Record<string, unknown>,
    });
    return toPartner(res.data);
  } catch (error) {
    console.error('Failed to update partner:', error);
    throw error;
  }
}

/**
 * 获取合作伙伴详情
 * @param id - ID
 * @returns 合作伙伴详情
 */
export async function getPartner(id: string): Promise<Partner | undefined> {
  const res = await portalClient.get<BasePartner>({
    url: `/partners/${id}`,
    path: {
      searchCriteria: id,
    },
  });
  return toPartner(res.data);
}
export const apiErrorMap: { [key: string]: { [key: string]: string } } = {
  LOGIN_NS_KEY_NOT_FOUND: {
    loginNsKey: 'Login Ns Key 不存在',
  },
  DUPLICATE: {
    loginNsKey: 'Login Ns Key 重复',
    loginEmailDomain: 'Login Email Domain 重复',
  },
  ROLES_NOT_MATCH: {
    'acl.roles': '角色范围不匹配',
  },
  PRODUCTS_NOT_MATCH: {
    'acl.products': '产品数据不匹配',
  },
  NAMESPACES_NOT_MATCH: {
    'acl.namespaces': '用户范围不匹配',
  },
};
