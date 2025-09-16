import { ProductDetailPage as BaseBubblepalPage } from "@haivivi/pms-sdk-ts-fetch";
import { mergeObject } from "@repo/ts-utils/object";
import { getBubblepalDefault } from "./data";
import { BubblepalPage } from "./type";

export function toBubblepalPage(data: BaseBubblepalPage): BubblepalPage {
  const merged = mergeObject(getBubblepalDefault(data.langCode), data);
  return {
    hero: merged.hero,
    lang: merged.langCode,
  };
}
