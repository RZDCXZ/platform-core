import type { Provider as BaseProvider } from '@haivivi/push-sdk-ts-fetch';

import { pushClient } from 'src/lib/sdk';
import { IResponsePaginated } from 'src/types/actions';

import { toProvider } from './dto';
import { ListProviderQuery, Provider } from './types';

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
