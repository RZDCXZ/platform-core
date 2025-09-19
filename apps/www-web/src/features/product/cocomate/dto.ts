import { CocomatePage as BaseCocomatePage } from "@haivivi/pms-sdk-ts-fetch";
import { mergeObject } from "@repo/ts-utils/object";
import { cocomateDefault } from "./data";
import { CocomatePage } from "./type";

export function toCocomatePage(data?: BaseCocomatePage): CocomatePage {
  const merged = mergeObject(cocomateDefault, data);
  return {
    hero: merged.hero,
    lang: merged.langCode,
  };
}
