import {
  ProductDetailPage as BaseType,
  FaqPage as BaseFaqPage,
  UpsertProductDetailPageDto,
  Shop as BaseShopType,
  UpsertShopDto,
  UpsertFaqPageDto,
} from "@haivivi/pms-sdk-ts-fetch";

import { FaqPage, ProductDetailPage, Shop } from "./types";

export type { UpsertProductDetailPageDto, UpsertShopDto, UpsertFaqPageDto };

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

export function toFaqPage(data: BaseFaqPage): FaqPage {
  return {
    id: data.id,
    content: data.content,
    langCode: data.langCode,
    createAt: data.createAt,
    updateAt: data.updateAt,
    createBy: data.createBy,
    updateBy: data.updateBy,
  };
}
