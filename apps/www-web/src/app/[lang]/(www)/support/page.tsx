import { Header } from "src/components/header";
import { getDictionary } from "src/dictionaries";

import { getFaqContent } from "src/features/support";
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
  const dict = await getDictionary(lang);

  return {
    title: dict["Support Page Title"],
    description: dict["Support Page Description"],
  };
}

export default async function Page(props: ComponentProps) {
  const params = await props.params;
  const searchParams = await props.searchParams;

  const { lang } = params;
  const isPreview = searchParams.preview !== undefined;
  const status = isPreview ? "DRAFT" : "PUBLISHED";

  const dict = await getDictionary(lang);
  const supportContent = await getFaqContent(lang, dict, status);

  return (
    <div className="min-h-screen w-full overflow-hidden">
      <Header initTextWhite={false} />

      <SupportBanner dict={dict} supportContent={supportContent?.content} />
    </div>
  );
}
