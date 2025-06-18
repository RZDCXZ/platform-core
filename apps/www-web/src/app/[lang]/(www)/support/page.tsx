import { Header } from "src/components/header";
import SupportBanner from "src/components/support";
import { getDictionary } from "src/dictionaries";

import { getSupportData } from "./action";

import type { Metadata } from "next";
import type { FaqSection } from "src/features/pms";

interface ComponentProps {
  params: Promise<{
    lang: string;
  }>;
}

export async function generateMetadata(props: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const params = await props.params;
  const { lang } = params;
  const dict = await getDictionary(lang);

  return {
    title: dict["Support Page Title"],
    description: dict["Support Page Description"],
  };
}

export default async function Page(props: ComponentProps) {
  const params = await props.params;

  const { lang } = params;

  const dict = await getDictionary(lang);
  const supportPrimary = await getSupportData(lang);
  const supportSecondary = await getSupportData(lang === "zh" ? "en" : "zh");
  const supportDefault: FaqSection[] = [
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

  const supportData = [supportPrimary || [], supportSecondary || []].find(
    (item) => item.length > 0,
  );

  return (
    <div className="min-h-screen w-full overflow-hidden">
      <Header initTextWhite={false} lang={lang} />
      <SupportBanner
        dict={dict}
        lang={lang}
        supportData={supportData || supportDefault}
      />
    </div>
  );
}
