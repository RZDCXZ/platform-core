import { t } from "@lingui/macro";
import { Header } from "src/components/header";
import { getApplicationContent } from "src/features/application/service";
import { initLingui } from "src/lib/i18n";
import { ApplicationDownloadBanner } from "./components/download/application-download-banner";
import { ApplicationIntroduceBanner } from "./components/introduce/application-introduce-banner";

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
    title: t(i18n)`应用下载 - Haivivi 跃然创新`,
    description: t(i18n)`应用下载 - Haivivi 跃然创新`,
  };
}

export default async function ApplicationPage(props: ComponentProps) {
  const params = await props.params;
  const searchParams = await props.searchParams;

  const isPreview = searchParams.preview !== undefined;
  const status = isPreview ? "DRAFT" : "PUBLISHED";

  const { lang } = params;

  const applicationContent = await getApplicationContent(lang, status);

  return (
    <div className="w-full overflow-hidden" id="application-page">
      <Header initTextWhite={false} />

      <ApplicationDownloadBanner
        download={applicationContent?.download}
        qr={applicationContent?.qr}
        material={applicationContent?.material}
      />
      <ApplicationIntroduceBanner images={applicationContent?.image} />
    </div>
  );
}
