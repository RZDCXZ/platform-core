import { t } from "@lingui/core/macro";
import { Metadata } from "next";
import { Header } from "src/components/header";
import MdBanner from "src/components/md-banner";
import { getUserAgreementContent } from "src/features/user-agreement";

interface ComponentProps {
  params: Promise<{
    lang: string;
  }>;
}

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: t`User Agreement Page Title`,
    description: t`User Agreement Page Description`,
  };
}

export default async function Page(props: ComponentProps) {
  const params = await props.params;

  const { lang } = params;

  const data = await getUserAgreementContent(lang);

  return (
    <div className="custom-em flex justify-center bg-white py-16 text-black">
      <Header initTextWhite={false} />
      <MdBanner content={data?.markdownContent?.content} />
    </div>
  );
}
