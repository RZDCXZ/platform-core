import { t } from "@lingui/core/macro";
import { initLingui } from "src/lib/i18n/server";
import { FaqSection } from "./type";

export async function getSupportContent(
  langCode: string,
): Promise<FaqSection[]> {
  const { i18n } = await initLingui(langCode);
  return [
    {
      title: t(i18n)`Support Product Overview`,
      items: [
        {
          question: t(i18n)`Support BubblePal title`,
          answer: t(i18n)`Support BubblePal content`,
        },
        {
          question: t(i18n)`Support Suitable title`,
          answer: t(i18n)`Support Suitable content`,
        },
      ],
    },
    {
      title: t(i18n)`Support Usage`,
      items: [
        {
          question: t(i18n)`Support Start Using title`,
          answer: t(i18n)`Support Start Using content`,
        },
        {
          question: t(i18n)`Support Operations title`,
          answer: t(i18n)`Support Operations content`,
        },
        {
          question: t(i18n)`Support Connect title`,
          answer: t(i18n)`Support Connect content`,
        },
      ],
    },
    {
      title: t(i18n)`Support Educational`,
      items: [
        {
          question: t(i18n)`Support Interactions title`,
          answer: t(i18n)`Support Interactions content`,
        },
        {
          question: t(i18n)`Support Multilingual title`,
          answer: t(i18n)`Support Multilingual content`,
        },
      ],
    },
    {
      title: t(i18n)`Support Technical`,
      items: [
        {
          question: t(i18n)`Support Maintenance title`,
          answer: t(i18n)`Support Maintenance content`,
        },
        {
          question: t(i18n)`Support Service title`,
          answer: t(i18n)`Support Service content`,
        },
      ],
    },
    {
      title: t(i18n)`Support Purchase`,
      items: [
        {
          question: t(i18n)`Support Purchase title`,
          answer: t(i18n)`Support Purchase content`,
        },
        {
          question: t(i18n)`Support Exchange title`,
          answer: t(i18n)`Support Exchange content`,
        },
        {
          question: t(i18n)`Support Warranty title`,
          answer: t(i18n)`Support Warranty content`,
        },
      ],
    },
  ];
}
