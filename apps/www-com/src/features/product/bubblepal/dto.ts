import { mergeObject } from "@repo/ts-utils/object";
import { getBubblepalDefault } from "./data";
import { BaseBubblepalPage, BubblepalPage } from "./type";

export function toBubblepalPage(data: BaseBubblepalPage): BubblepalPage {
  const merged = mergeObject(getBubblepalDefault(data.langCode), data);
  return {
    hero: merged.hero,
    lang: merged.langCode,
  };
}
