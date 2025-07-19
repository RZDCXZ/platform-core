import { t } from "@lingui/macro";
import { mergeObject } from "@repo/ts-utils/helpers";
import ApplicationDownload, {
  ApplicationDownloadMobile,
} from "src/components/application-banner/download";
import ApplicationIntroduce, {
  ApplicationIntroduceMobile,
} from "src/components/application-banner/introduce";
import { Header } from "src/components/header";
import { switchLang } from "src/lib/i18n";

import { getApplicationData } from "./action";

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
    title: t`应用下载 - Haivivi 跃然创新`,
    description: t`应用下载 - Haivivi 跃然创新`,
  };
}

export default async function ApplicationPage(props: ComponentProps) {
  const params = await props.params;

  const { lang } = params;

  const applicationPrimary = await getApplicationData(lang);
  const applicationSecondary = await getApplicationData(
    lang === "zh" ? "en" : "zh",
  );
  const applicationDefault = {
    download: {
      androidUrl: "https://static.haivivi.com/build/HaiviviPal_global_b141.apk",
      iosUrl: "https://apps.apple.com/us/app/haivivi-pal/id6504735196",
    },
    image: {
      conversationImageMobileUrl: "/assets/application/introduce-2-mobile.png",
      conversationImageWebUrl: "/assets/application/introduce-2.svg",
      progressImageMobileUrl: "/assets/application/introduce-1-mobile.png",
      progressImageWebUrl: "/assets/application/introduce-1.png",
    },
    material: {
      appImageMobileUrl:
        lang === "en"
          ? "/assets/application/phone-en-mobile.png"
          : "/assets/application/phone-zh-mobile.png",
      appImageWebUrl:
        lang === "en"
          ? "/assets/application/phone.svg"
          : "/assets/application/phone-zh.svg",
    },
    qr: {
      downloadUrl:
        "https://static.haivivi.cn/bubblepal/1720102742740_4c7e7dd6.jpeg",
    },
  };
  const mergeApplication = mergeObject(
    applicationDefault,
    applicationSecondary,
    applicationPrimary,
  );

  return (
    <div className="w-full overflow-hidden" id="application-page">
      <Header initTextWhite={false} lang={lang} />

      <ApplicationDownload applicationData={mergeApplication} lang={lang} />
      <ApplicationDownloadMobile
        applicationData={mergeApplication}
        lang={lang}
      />

      <ApplicationIntroduce images={mergeApplication.image} lang={lang} />
      <ApplicationIntroduceMobile images={mergeApplication.image} lang={lang} />
    </div>
  );
}
