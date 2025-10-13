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

export type PrivacyPolicyPage = {
  id: string;
  createAt?: Date;
  updateAt?: Date;
  createBy?: string;
  updateBy?: string;
  langCode: string;
  status: WebsiteContentStatus;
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
  status: WebsiteContentStatus;
};

export type UserAgreementPage = {
  id: string;
  createAt?: Date;
  updateAt?: Date;
  createBy?: string;
  updateBy?: string;
  langCode: string;
  markdownContent: MarkdownContent;
  status: WebsiteContentStatus;
};

export interface ListLeadsQuery {
  count?: boolean;
  limit?: number;
  offset?: number;
  sort?: "createAt" | "-createAt" | "updateAt" | "-updateAt";
  createAt_gt?: Date;
  createAt_gte?: Date;
  createAt_lt?: Date;
  createAt_lte?: Date;
  email?: string;
  email_like?: string;
  id?: Array<string>;
  updateAt_gt?: Date;
  updateAt_gte?: Date;
  updateAt_lt?: Date;
  updateAt_lte?: Date;
}

export interface Leads {
  id: string;
  createAt?: Date;
  updateAt?: Date;
  createBy?: string;
  updateBy?: string;
  email?: string;
}
