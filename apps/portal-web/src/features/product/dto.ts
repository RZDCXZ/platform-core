import type { Product as BaseProduct } from "@haivivi/pms-sdk-ts-fetch";

import type { Product } from "./types";

/**
 * 转换 product
 * @param product - 后端 product
 * @returns 前端 product
 */
export function toProduct(product: BaseProduct): Product {
  return {
    name: product.name,
    spu: product.spu,
    sku: product.sku,
    code: product.code,
    model: product.model,
    barcode: product.barcode,
    picture: product.picture,
    id: product.id,
    createAt: product.createAt,
    updateAt: product.updateAt,
  };
}
