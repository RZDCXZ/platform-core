import {
  ProductDetailPage as BaseType,
  UpsertProductDetailPageDto,
  Shop as BaseShopType,
  UpsertShopDto,
} from "@haivivi/pms-sdk-ts-fetch";

import { ProductDetailPage, Shop } from "./types";

export type { UpsertProductDetailPageDto, UpsertShopDto };

export function toProductDetailPage(data: BaseType): ProductDetailPage {
  return {
    id: data.id,
    hero: data.hero,
    langCode: data.langCode,
    createAt: data.createAt,
    updateAt: data.updateAt,
    createBy: data.createBy,
    updateBy: data.updateBy,
  };
}

export function toShop(data: BaseShopType): Shop {
  return {
    id: data.id,
    langCode: data.langCode,
    tmallUrl: data.tmallUrl,
    tmallQr: data.tmallQr,
    tikTokCommand: data.tikTokCommand,
    tikTokQr: data.tikTokQr,
    officialUrl: data.officialUrl,
    officialQr: data.officialQr,
    createAt: data.createAt,
    updateAt: data.updateAt,
    createBy: data.createBy,
    updateBy: data.updateBy,
  };
}
