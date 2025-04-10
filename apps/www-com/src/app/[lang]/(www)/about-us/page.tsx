import { t } from "@lingui/macro";
import { switchLang } from "@repo/i18n";
import { mergeObject } from "@repo/ts-utils/helpers";
import type { Metadata } from "next";

import {
  AboutUsContent,
  AboutUsContentMobile,
} from "src/components/about-us-banner/about-us-content";
import {
  AboutUsTitle,
  AboutUsTitleMobile,
} from "src/components/about-us-banner/about-us-title";
import { Header } from "src/components/header";

import { getAboutUsData } from "./action";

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
    title: t`关于我们 - Haivivi 跃然创新`,
    description: t`关于我们 - Haivivi 跃然创新`,
  };
}

export default async function Page({ params: { lang } }: ComponentProps) {
  const aboutUsPrimary = await getAboutUsData(lang);
  const aboutUsSecondary = await getAboutUsData(lang === "zh" ? "en" : "zh");
  const aboutUsDefault = {
    image: {
      mobileUrl: "/assets/about-us/about-us-main.svg",
    },
  };
  const mergeHomePage = mergeObject(
    aboutUsDefault,
    aboutUsSecondary,
    aboutUsPrimary,
  );
  return (
    <div className="w-full overflow-hidden" id="about-page">
      <Header initTextWhite={false} lang={lang} />
      <AboutUsTitle imageUrl={mergeHomePage.image.webUrl} lang={lang} />
      <AboutUsTitleMobile
        imageUrl={mergeHomePage.image.mobileUrl}
        lang={lang}
      />

      <AboutUsContent lang={lang} />
      <AboutUsContentMobile lang={lang} />
    </div>
  );
}
