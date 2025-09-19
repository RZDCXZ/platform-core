import { getSupportContent } from "./data";
import type { FaqPage } from "./type";

export async function toFaqPage(faqPage: FaqPage): Promise<FaqPage> {
  return {
    ...faqPage,
    content:
      faqPage.content && faqPage.content.length > 0
        ? faqPage.content
        : await getSupportContent(faqPage.langCode),
  };
}
