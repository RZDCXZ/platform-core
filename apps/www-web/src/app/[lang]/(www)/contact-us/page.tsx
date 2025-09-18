import { t } from "@lingui/macro";
import {
  ContactUsLabels,
  ContactUsTitle,
} from "src/components/contact-us-banner";
import ContactUsMobile from "src/components/contact-us-banner/contact-us-mobile";
import { Header } from "src/components/header";
import { initLingui } from "src/lib/i18n";

import type { Metadata } from "next";

export async function generateMetadata(props: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const params = await props.params;
  const { lang } = params;
  const { i18n } = await initLingui(lang);
  return {
    title: t(i18n)`联系我们 - Haivivi 跃然创新`,
    description: t(i18n)`联系我们 - Haivivi 跃然创新`,
  };
}

export default async function Page() {
  return (
    <div id="contact-us-page">
      <Header initTextWhite={false} />
      <ContactUsTitle />
      <ContactUsLabels />

      <ContactUsMobile />
    </div>
  );
}
