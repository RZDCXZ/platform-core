import { FaqSection } from "./type";

export function getSupportContent(
  dict: any,
): FaqSection[] {
  return [
    {
      title: dict["Support Product Overview"],
      items: [
        {
          question: dict["Support BubblePal title"],
          answer: dict["Support BubblePal content"],
        },
        {
          question: dict["Support Suitable title"],
          answer: dict["Support Suitable content"],
        },
      ],
    },
    {
      title: dict["Support Usage"],
      items: [
        {
          question: dict["Support Start Using title"],
          answer: dict["Support Start Using content"],
        },
        {
          question: dict["Support Operations title"],
          answer: dict["Support Operations content"],
        },
        {
          question: dict["Support Connect title"],
          answer: dict["Support Connect content"],
        },
      ],
    },
    {
      title: dict["Support Educational"],
      items: [
        {
          question: dict["Support Interactions title"],
          answer: dict["Support Interactions content"],
        },
        {
          question: dict["Support Multilingual title"],
          answer: dict["Support Multilingual content"],
        },
      ],
    },
    {
      title: dict["Support Technical"],
      items: [
        {
          question: dict["Support Maintenance title"],
          answer: dict["Support Maintenance content"],
        },
        {
          question: dict["Support Service title"],
          answer: dict["Support Service content"],
        },
      ],
    },
    {
      title: dict["Support Purchase"],
      items: [
        {
          question: dict["Support Purchase title"],
          answer: dict["Support Purchase content"],
        },
        {
          question: dict["Support Exchange title"],
          answer: dict["Support Exchange content"],
        },
        {
          question: dict["Support Warranty title"],
          answer: dict["Support Warranty content"],
        },
      ],
    },
  ];
}
