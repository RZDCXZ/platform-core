import { ApplicationPage as BaseApplicationPage } from "@haivivi/pms-sdk-ts-fetch";
import { mergeObject } from "@repo/ts-utils/object";
import { getApplicationDefault } from "./data";
import { ApplicationPage } from "./type";

export function toApplicationPage(data: BaseApplicationPage): ApplicationPage {
  const applicationDefault = getApplicationDefault(data.langCode);
  const merged = mergeObject(applicationDefault, data);
  return {
    qr: merged.qr,
    download: merged.download,
    material: merged.material,
    image: merged.image,
    lang: merged.langCode,
  };
}
