import { t } from "@lingui/core/macro";
import { FaqSection } from "./type";

export function getSupportContent(): FaqSection[] {
  return [
    {
      title: t`Support Product Overview`,
      items: [
        {
          question: t`Support BubblePal title`,
          answer: t`Support BubblePal content`,
        },
        {
          question: t`Support Suitable title`,
          answer: t`Support Suitable content`,
        },
      ],
    },
    {
      title: t`Support Usage`,
      items: [
        {
          question: t`Support Start Using title`,
          answer: t`Support Start Using content`,
        },
        {
          question: t`Support Operations title`,
          answer: t`Support Operations content`,
        },
        {
          question: t`Support Connect title`,
          answer: t`Support Connect content`,
        },
      ],
    },
    {
      title: t`Support Educational`,
      items: [
        {
          question: t`Support Interactions title`,
          answer: t`Support Interactions content`,
        },
        {
          question: t`Support Multilingual title`,
          answer: t`Support Multilingual content`,
        },
      ],
    },
    {
      title: t`Support Technical`,
      items: [
        {
          question: t`Support Maintenance title`,
          answer: t`Support Maintenance content`,
        },
        {
          question: t`Support Service title`,
          answer: t`Support Service content`,
        },
      ],
    },
    {
      title: t`Support Purchase`,
      items: [
        {
          question: t`Support Purchase title`,
          answer: t`Support Purchase content`,
        },
        {
          question: t`Support Exchange title`,
          answer: t`Support Exchange content`,
        },
        {
          question: t`Support Warranty title`,
          answer: t`Support Warranty content`,
        },
      ],
    },
  ];
}
