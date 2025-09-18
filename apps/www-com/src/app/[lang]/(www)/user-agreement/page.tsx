import { t } from "@lingui/core/macro";
import { Metadata } from "next";
import { Header } from "src/components/header";
import MdBanner from "src/components/md-banner";
import { getUserAgreementContent } from "src/features/user-agreement";
import { initLingui } from "src/lib/i18n";

interface ComponentProps {
  params: Promise<{
    lang: string;
  }>;
  searchParams: Promise<{
    preview?: string;
  }>;
}

export async function generateMetadata(
  props: ComponentProps,
): Promise<Metadata> {
  const params = await props.params;
  const { lang } = params;
  const { i18n } = await initLingui(lang);
  return {
    title: t(i18n)`User Agreement Page Title`,
    description: t(i18n)`User Agreement Page Description`,
  };
}

export default async function Page(props: ComponentProps) {
  const params = await props.params;
  const searchParams = await props.searchParams;

  const { lang } = params;
  const isPreview = searchParams.preview !== undefined;
  const status = isPreview ? "DRAFT" : "PUBLISHED";

  const data = await getUserAgreementContent(lang, status);

  return (
    <div className="custom-em flex justify-center bg-white py-16 text-black">
      <Header initTextWhite={false} />
      <MdBanner content={data?.markdownContent?.content} />
    </div>
  );
}
