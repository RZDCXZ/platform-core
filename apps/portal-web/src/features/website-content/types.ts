import { MarkdownContent } from "../document";

export type WebsiteContentStatus = "DRAFT" | "PUBLISHED";

export type ProductDetail = {
  videoUrl?: string;
};

export type ProductDetailPage = {
  id: string;
  createAt?: Date;
  updateAt?: Date;
  createBy?: string;
  updateBy?: string;
  hero?: ProductDetail;
  langCode: string;
  status: WebsiteContentStatus;
};

export type UpsertPrivacyPolicyPageDto = {
  markdownContentId?: string;
};

export type PrivacyPolicyPage = {
  id: string;
  createAt?: Date;
  updateAt?: Date;
  createBy?: string;
  updateBy?: string;
  langCode: string;
  markdownContent: MarkdownContent;
};

export type Shop = {
  id: string;
  createAt?: Date;
  updateAt?: Date;
  createBy?: string;
  updateBy?: string;
  langCode: string;
  tmallUrl?: string;
  tmallQr?: string;
  tikTokCommand?: string;
  tikTokQr?: string;
  officialUrl?: string;
  officialQr?: string;
  status: WebsiteContentStatus;
};

export type FaqItem = {
  question?: string;
  answer?: string;
};

export type FaqSection = {
  title?: string;
  items?: FaqItem[];
};

export type FaqPage = {
  id: string;
  createAt?: Date;
  updateAt?: Date;
  createBy?: string;
  updateBy?: string;
  content?: FaqSection[];
  langCode: string;
  status: WebsiteContentStatus;
};

export type Cocomate = {
  videoUrl?: string;
};

export type CocomatePage = {
  id: string;
  createAt?: Date;
  updateAt?: Date;
  createBy?: string;
  updateBy?: string;
  hero?: Cocomate;
  langCode: string;
};

export type UpsertUserAgreementPageDto = {
  markdownContentId?: string;
};

export type UserAgreementPage = {
  id: string;
  createAt?: Date;
  updateAt?: Date;
  createBy?: string;
  updateBy?: string;
  langCode: string;
  markdownContent: MarkdownContent;
};
