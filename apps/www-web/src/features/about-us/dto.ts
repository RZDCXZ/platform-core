import { AboutUsPage as BaseAboutUsPage } from "@haivivi/pms-sdk-ts-fetch";
import { mergeObject } from "@repo/ts-utils/object";
import { aboutUsDefault } from "./data";
import { AboutUsPage } from "./type";

export function toAboutUsPage(data?: BaseAboutUsPage): AboutUsPage {
  const merged = mergeObject(aboutUsDefault, data);
  return {
    lang: merged.langCode,
    image: merged.image,
  };
}
