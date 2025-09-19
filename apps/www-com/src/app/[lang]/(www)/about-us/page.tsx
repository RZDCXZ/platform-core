import { t } from "@lingui/macro";

import { Header } from "src/components/header";
import { getAboutUsContent } from "src/features/about-us";
import { initLingui } from "src/lib/i18n";

import { AboutUsContentBanner } from "./components/about-us-content";
import { AboutUsTitleBanner } from "./components/about-us-title";

import type { Metadata } from "next";

interface ComponentProps {
  params: Promise<{
    lang: string;
  }>;
  searchParams: Promise<{
    preview?: string;
  }>;
}

export async function generateMetadata(props: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const params = await props.params;
  const { lang } = params;
  const { i18n } = await initLingui(lang);
  return {
    title: t(i18n)`关于我们 - Haivivi 跃然创新`,
    description: t(i18n)`关于我们 - Haivivi 跃然创新`,
  };
}

export default async function Page(props: ComponentProps) {
  const params = await props.params;
  const searchParams = await props.searchParams;

  const isPreview = searchParams.preview !== undefined;
  const status = isPreview ? "DRAFT" : "PUBLISHED";

  const { lang } = params;

  const aboutUsContent = await getAboutUsContent(lang, status);

  return (
    <div className="w-full overflow-hidden" id="about-page">
      <Header initTextWhite={false} />
      <AboutUsTitleBanner image={aboutUsContent?.image} />
      <AboutUsContentBanner />
    </div>
  );
}
