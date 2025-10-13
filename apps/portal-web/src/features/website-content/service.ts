import { HomePage, UpsertHomePageDto } from "@haivivi/pms-sdk-ts-fetch";

import { pms } from "@/lib/sdk";
import { IResponsePaginated } from "@/types/actions";

import {
  toCocomatePage,
  toFaqPage,
  toPrivacyPolicyPage,
  toProductDetailPage,
  toShop,
  toUserAgreementPage,
  UpsertCocomatePageDto,
  UpsertFaqPageDto,
  UpsertProductDetailPageDto,
  type UpsertShopDto,
  UpsertPrivacyPolicyPageDto,
  UpsertUserAgreementPageDto,
  toLeads,
} from "./dto";
import { FaqPage, Leads, ListLeadsQuery } from "./types";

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

export async function upsertPrivacyPolicyContent(
  langCode: string,
  data: UpsertPrivacyPolicyPageDto,
) {
  const res = await pms.upsertPrivacyPolicyContent({
    path: { langCode },
    body: data,
  });
  return toPrivacyPolicyPage(res.data);
}

export async function upsertUserAgreementContent(
  langCode: string,
  data: UpsertUserAgreementPageDto,
) {
  const res = await pms.upsertUserAgreementContent({
    path: { langCode },
    body: data,
  });
  return toUserAgreementPage(res.data);
}

export async function listPrivacyPolicyContents() {
  const res = await pms.listPrivacyPolicyContents();
  return (res.data || []).map((item) => toPrivacyPolicyPage(item));
}

export async function listUserAgreementContents() {
  const res = await pms.listUserAgreementContents();
  return (res.data || []).map((item) => toUserAgreementPage(item));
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
export async function listLeads(
  query: ListLeadsQuery = {},
): Promise<IResponsePaginated<Leads>> {
  const { limit = 20, offset = 0, sort, ...filter } = query;
  const res = await pms.listLeads({
    query: {
      _limit: limit,
      _offset: offset,
      _sort: sort,
      ...filter,
    },
  });
  const _total = res.response.headers.get("x-total-count");
  return {
    result: res.data.map(toLeads),
    total: _total !== null ? Number(_total) : 0,
  };
}
