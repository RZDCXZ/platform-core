export type WebsiteContentStatus = "DRAFT" | "PUBLISHED";

export type ApplicationQr = {
  download?: string;
  downloadUrl?: string;
};
export type ApplicationDownload = {
  androidUrl?: string;
  iosUrl?: string;
};

export type ApplicationImage = {
  progressImageWebUrl?: string;
  progressImageMobileUrl?: string;
  conversationImageWebUrl?: string;
  conversationImageMobileUrl?: string;
};

export type ApplicationMaterial = {
  appImageWebUrl?: string;
  appImageMobileUrl?: string;
};

export type ApplicationPage = {
  qr?: ApplicationQr;
  download?: ApplicationDownload;
  material?: ApplicationMaterial;
  image?: ApplicationImage;
  lang: string;
};
