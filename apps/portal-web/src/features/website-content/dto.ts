import {
  CocomatePage as BaseCocomatePage,
  FaqPage as BaseFaqPage,
  PrivacyPolicyPage as BasePrivacyPolicyPage,
  Shop as BaseShopType,
  ProductDetailPage as BaseType,
  UserAgreementPage as BaseUserAgreementPage,
  HomeComment,
  HomePage,
  UpsertCocomatePageDto,
  UpsertFaqPageDto,
  UpsertHomePageDto,
  UpsertProductDetailPageDto,
  UpsertShopDto,
  UpsertPrivacyPolicyPageDto,
  UpsertUserAgreementPageDto,
  Leads as BaseLeads,
} from "@haivivi/pms-sdk-ts-fetch";

import {
  CocomatePage,
  FaqPage,
  Leads,
  PrivacyPolicyPage,
  ProductDetailPage,
  Shop,
  UserAgreementPage,
} from "./types";

export type {
  UpsertCocomatePageDto,
  UpsertFaqPageDto,
  UpsertProductDetailPageDto,
  UpsertShopDto,
  UpsertPrivacyPolicyPageDto,
  UpsertUserAgreementPageDto,
};

export function toProductDetailPage(data: BaseType): ProductDetailPage {
  return {
    id: data.id,
    hero: data.hero,
    langCode: data.langCode,
    status: data.status,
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
    status: data.status,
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
    status: data.status,
    createAt: data.createAt,
    updateAt: data.updateAt,
    createBy: data.createBy,
    updateBy: data.updateBy,
  };
}

export function toPrivacyPolicyPage(
  privacyPolicyPage: BasePrivacyPolicyPage,
): PrivacyPolicyPage {
  return {
    id: privacyPolicyPage.id,
    createAt: privacyPolicyPage.createAt,
    updateAt: privacyPolicyPage.updateAt,
    createBy: privacyPolicyPage.createBy,
    updateBy: privacyPolicyPage.updateBy,
    langCode: privacyPolicyPage.langCode,
    status: privacyPolicyPage.status,
    markdownContent: privacyPolicyPage.markdownContent,
  };
}

export function toUserAgreementPage(
  userAgreementPage: BaseUserAgreementPage,
): UserAgreementPage {
  return {
    id: userAgreementPage.id,
    createAt: userAgreementPage.createAt,
    updateAt: userAgreementPage.updateAt,
    createBy: userAgreementPage.createBy,
    updateBy: userAgreementPage.updateBy,
    langCode: userAgreementPage.langCode,
    status: userAgreementPage.status,
    markdownContent: userAgreementPage.markdownContent,
  };
}

export function toCocomatePage(data: BaseCocomatePage): CocomatePage {
  return {
    id: data.id,
    hero: data.hero,
    langCode: data.langCode,
    status: data.status,
    createAt: data.createAt,
    updateAt: data.updateAt,
    createBy: data.createBy,
    updateBy: data.updateBy,
  };
}

export function toLeads(data: BaseLeads): Leads {
  return {
    id: data.id,
    createAt: data.createAt,
    updateAt: data.updateAt,
    createBy: data.createBy,
    updateBy: data.updateBy,
    email: data.email,
  };
}

export type { HomeComment, HomePage, UpsertHomePageDto };
