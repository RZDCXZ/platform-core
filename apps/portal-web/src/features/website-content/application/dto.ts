import {
  ApplicationPage as BaseApplicationPage,
  UpsertApplicationPageDto,
} from "@haivivi/pms-sdk-ts-fetch";

import { ApplicationPage } from "./types";

export type { UpsertApplicationPageDto };

export function toApplicationPage(data: BaseApplicationPage): ApplicationPage {
  return {
    id: data.id,
    qr: data.qr,
    download: data.download,
    material: data.material,
    image: data.image,
    status: data.status,
    langCode: data.langCode,
    createAt: data.createAt,
    updateAt: data.updateAt,
    createBy: data.createBy,
    updateBy: data.updateBy,
  };
}
