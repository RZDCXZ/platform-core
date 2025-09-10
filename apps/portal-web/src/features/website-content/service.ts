import { pms } from "@/lib/sdk";

import {
  toProductDetailPage,
  type UpsertProductDetailPageDto,
  toShop,
  type UpsertShopDto,
} from "./dto";

export async function getProductDetailPageList() {
  const res = await pms.listProductDetailContents();
  return (res.data || []).map((item) => toProductDetailPage(item));
}

export async function upsertProductDetailPage(
  langCode: string,
  data: UpsertProductDetailPageDto,
) {
  const res = await pms.upsertProductDetailContent({
    path: { langCode },
    body: data,
  });
  return toProductDetailPage(res.data);
}

export async function getShopList() {
  const res = await pms.listShops();
  return (res.data || []).map((item) => toShop(item));
}

export async function upsertShop(langCode: string, data: UpsertShopDto) {
  const res = await pms.upsertShop({
    path: { langCode },
    body: data,
  });
  return toShop(res.data);
}
