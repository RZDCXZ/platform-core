import { t } from "@lingui/macro";
import { switchLang } from "@repo/i18n";
import {
  ContactUsLabels,
  ContactUsTitle,
} from "src/components/contact-us-banner";
import ContactUsMobile from "src/components/contact-us-banner/contact-us-mobile";
import { Header } from "src/components/header";

import type { Metadata } from "next";

interface ComponentProps {
  params: {
    lang: string;
  };
}

export function generateMetadata({
  params,
}: {
  params: { lang: string };
}): Metadata {
  const { lang } = params;
  switchLang(lang);
  return {
    title: t`联系我们 - Haivivi 跃然创新`,
    description: t`联系我们 - Haivivi 跃然创新`,
  };
}

export default function Page({ params: { lang } }: ComponentProps) {
  return (
    <div id="contact-us-page">
      <Header initTextWhite={false} lang={lang} />
      <ContactUsTitle lang={lang} />
      <ContactUsLabels lang={lang} />

      <ContactUsMobile lang={lang} />
    </div>
  );
}
