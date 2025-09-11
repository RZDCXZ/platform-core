import { HomePage, UpsertHomePageDto } from "@haivivi/pms-sdk-ts-fetch";

import { pms } from "@/lib/sdk";

import {
  toCocomatePage,
  toFaqPage,
  toProductDetailPage,
  toShop,
  UpsertCocomatePageDto,
  UpsertFaqPageDto,
  UpsertProductDetailPageDto,
  UpsertShopDto,
} from "./dto.ts";
import { FaqPage } from "./types";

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

export async function listFaqContents() {
  const res = await pms.listFaqContents();
  return (res.data || []).map((item) => toFaqPage(item));
}

export async function getFaqContent(langCode: string): Promise<FaqPage> {
  const res = await pms.getFaqContent({
    path: {
      langCode: langCode,
    },
  });
  return toFaqPage(res.data);
}

export async function upsertFaqContent(
  langCode: string,
  data: UpsertFaqPageDto,
): Promise<FaqPage> {
  const res = await pms.upsertFaqContent({
    path: { langCode },
    body: data,
  });
  return toFaqPage(res.data);
}

export async function listCocomateContents() {
  const res = await pms.listCocomateContents();
  return (res.data || []).map((item) => toCocomatePage(item));
}

export async function upsertCocomatePage(
  langCode: string,
  data: UpsertCocomatePageDto,
) {
  const res = await pms.upsertCocomateContent({
    path: { langCode },
    body: data,
  });
  return toCocomatePage(res.data);
}

export async function getHomeContent(): Promise<HomePage[]> {
  const res = await pms.listHomeContents();
  return res.data;
}
export async function upsertHomePage(
  langCode: string,
  data: UpsertHomePageDto,
) {
  const res = await pms.upsertHomeContent({
    path: { langCode },
    body: data,
  });
  return res.data;
}
