export type WebsiteContentStatus = "DRAFT" | "PUBLISHED";

export type HomeFeature = {
  imageWebUrls?: string[];
  imageMobileUrls?: string[];
};

export type HomeHero = {
  bgVideoWebUrl?: string;
  bgImgMobileUrl?: string;
  videoUrl?: string;
};

export type HomeApp = {
  imageWebUrls?: string[];
  imageMobileUrls?: string[];
};

export type HomeComment = {
  type?: string;
  name?: string;
  content?: string;
  imageUrl?: string;
  imageCircle?: boolean;
};

export type HomePage = {
  lang: string;
  hero?: HomeHero[];
  feature?: HomeFeature;
  app?: HomeApp;
  comments?: HomeComment[];
};

export type CreateLeadsDto = {
  email?: string;
};

export type Shop = {
  lang: string;
  tmallUrl?: string;
  tmallQr?: string;
  tikTokCommand?: string;
  tikTokQr?: string;
  officialUrl?: string;
  officialQr?: string;
};

export type Leads = {
  id: string;
  createAt?: Date;
  updateAt?: Date;
  createBy?: string;
  updateBy?: string;
  email?: string;
};
