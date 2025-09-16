export type WebsiteContentStatus = "DRAFT" | "PUBLISHED";

export type AboutUsImage = {
  webUrl?: string;
  mobileUrl?: string;
};

export type AboutUsPage = {
  lang: string;
  image?: AboutUsImage;
};
