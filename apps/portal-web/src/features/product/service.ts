'use server';

import type { IResponsePaginated } from '@/types/actions';

import { pms } from 'src/lib/sdk';

import { toProduct } from './dto';
import type { ListProductQuery, Product } from './types';

/**
 * 列出 product
 * @param query - 查询条件
 * @returns product 列表
 */
export async function listProducts(
  query: ListProductQuery = {},
): Promise<IResponsePaginated<Product>> {
  const { limit = 10, offset = 0, sort, ...filter } = query;
  const res = await pms.listProducts({
    query: {
      _limit: limit,
      _offset: offset,
      _sort: sort,
      ...filter,
    },
  });
  const _total = res.response.headers.get('x-total-count');
  return {
    result: res.data.map(toProduct),
    total: _total !== null ? Number(_total) : 0,
  };
}
