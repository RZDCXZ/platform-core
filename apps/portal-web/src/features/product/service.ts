"use server";

import { pms } from "src/lib/sdk";

import type { IResponsePaginated } from "@/types/actions";

import { toProduct } from "./dto";

import type {
  ListProductQuery,
  Product,
  CreateProductDto,
  UpdateProductDto,
} from "./types";

/**
 * 列出 product
 * @param query - 查询条件
 * @returns product 列表
 */
export async function listProducts(
  query: ListProductQuery = {},
): Promise<IResponsePaginated<Product>> {
  const { limit = 20, offset = 0, sort, ...filter } = query;
  const res = await pms.listProducts({
    query: {
      _limit: limit,
      _offset: offset,
      _sort: sort,
      ...filter,
    },
  });
  const _total = res.response.headers.get("x-total-count");
  return {
    result: res.data.map(toProduct),
    total: _total !== null ? Number(_total) : 0,
  };
}

// 创建 product
export async function createProduct(
  product: CreateProductDto,
): Promise<Product> {
  const res = await pms.createProduct({
    body: product,
  });
  return toProduct(res.data);
}

// 更新 product
export async function updateProduct(
  id: string,
  product: UpdateProductDto,
): Promise<Product> {
  const res = await pms.updateProduct({
    path: {
      productId: id,
    },
    body: product,
  });
  return toProduct(res.data);
}

// 删除 product
export async function deleteProduct(id: string): Promise<void> {
  const res = await pms.deleteProduct({
    path: {
      productId: id,
    },
  });
  return res.data;
}
