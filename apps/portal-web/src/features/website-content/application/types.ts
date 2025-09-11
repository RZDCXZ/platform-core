import { WebsiteContentStatus } from "../types";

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
  id: string;
  createAt?: Date;
  updateAt?: Date;
  createBy?: string;
  updateBy?: string;
  qr?: ApplicationQr;
  download?: ApplicationDownload;
  material?: ApplicationMaterial;
  image?: ApplicationImage;
  langCode: string;
  status: WebsiteContentStatus;
};
