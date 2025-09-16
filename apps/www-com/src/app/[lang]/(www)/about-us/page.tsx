import { t } from "@lingui/macro";

import { Header } from "src/components/header";
import { getAboutUsContent } from "src/features/about-us";
import { switchLang } from "src/lib/i18n";

import { AboutUsContentBanner } from "./components/about-us-content";
import { AboutUsTitleBanner } from "./components/about-us-title";

import type { Metadata } from "next";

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
  switchLang(lang);
  return {
    title: t`关于我们 - Haivivi 跃然创新`,
    description: t`关于我们 - Haivivi 跃然创新`,
  };
}

export default async function Page(props: ComponentProps) {
  const params = await props.params;

  const { lang } = params;

  const aboutUsContent = await getAboutUsContent(lang);

  return (
    <div className="w-full overflow-hidden" id="about-page">
      <Header initTextWhite={false} lang={lang} />
      <AboutUsTitleBanner lang={lang} image={aboutUsContent?.image} />
      <AboutUsContentBanner lang={lang} />
    </div>
  );
}
