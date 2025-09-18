import { t } from "@lingui/core/macro";
import { Header } from "src/components/header";

import { getFaqContent } from "src/features/support";
import { initLingui } from "src/lib/i18n";
import SupportBanner from "./components";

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
    title: t(i18n)`Support Page Title`,
    description: t(i18n)`Support Page Description`,
  };
}

export default async function Page(props: ComponentProps) {
  const params = await props.params;
  const searchParams = await props.searchParams;

  const { lang } = params;
  const isPreview = searchParams.preview !== undefined;
  const status = isPreview ? "DRAFT" : "PUBLISHED";

  const supportContent = await getFaqContent(lang, status);

  return (
    <div className="min-h-screen w-full overflow-hidden">
      <Header initTextWhite={false} />

      <SupportBanner supportContent={supportContent?.content} />
    </div>
  );
}
