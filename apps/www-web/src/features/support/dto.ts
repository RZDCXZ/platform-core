import { getSupportContent } from "./data";
import type { FaqPage } from "./type";

export function toFaqPage(faqPage: FaqPage, dict: any): FaqPage {
  return {
    ...faqPage,
    content:
      faqPage.content && faqPage.content.length > 0 ?
        faqPage.content :
        getSupportContent(dict),
  };
}
