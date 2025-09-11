import {
  AboutUsPage as BaseAboutUsPage,
  UpsertAboutUsPageDto,
} from "@haivivi/pms-sdk-ts-fetch";

import { AboutUsPage } from "./types";

export type { UpsertAboutUsPageDto };

export function toAboutUsPage(data: BaseAboutUsPage): AboutUsPage {
  return {
    id: data.id,
    image: data.image,
    langCode: data.langCode,
    status: data.status,
    createAt: data.createAt,
    updateAt: data.updateAt,
    createBy: data.createBy,
    updateBy: data.updateBy,
  };
}
