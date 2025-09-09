import { ProductDetailPage as BaseType } from "@haivivi/pms-sdk-ts-fetch";

import { ProductDetailPage } from "./types";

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
