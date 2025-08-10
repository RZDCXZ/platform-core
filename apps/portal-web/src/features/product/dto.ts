import type { Product } from "./types";
import type { Product as BaseProduct } from "@haivivi/pms-sdk-ts-fetch";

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
    bu: product.bu,
    themeCssColor: product.themeCssColor,
    capatibilities: product.capatibilities,
    guaranteeDays: product.guaranteeDays,
    media: product.media,
    id: product.id,
    createAt: product.createAt,
    updateAt: product.updateAt,
    createBy: product.createBy,
    updateBy: product.updateBy,
  };
}

// 功能列表默认选项
export const capabilitiesOptions: { label: string; value: string }[] = [
  {
    label: "亮度",
    value: "brightness",
  },
  {
    label: "发光模式",
    value: "light_mode",
  },
  {
    label: "音量",
    value: "volume",
  },
];
