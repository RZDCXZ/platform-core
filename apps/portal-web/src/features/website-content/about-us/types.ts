import { WebsiteContentStatus } from "../types";

export type AboutUsImage = {
  webUrl?: string;
  mobileUrl?: string;
};

export type AboutUsPage = {
  id: string;
  createAt?: Date;
  updateAt?: Date;
  createBy?: string;
  updateBy?: string;
  image?: AboutUsImage;
  langCode: string;
  status: WebsiteContentStatus;
};
