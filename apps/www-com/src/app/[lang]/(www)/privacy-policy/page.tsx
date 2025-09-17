import { t } from "@lingui/core/macro";
import { Header } from "src/components/header";
import MdBanner from "src/components/md-banner";
import { getPrivacyPolicyContent } from "src/features/privacy-policy";

import type { Metadata } from "next";

interface ComponentProps {
  params: Promise<{
    lang: string;
  }>;
}

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: t`Privacy Policy Page Title`,
    description: t`Privacy Policy Page Description`,
  };
}

export default async function Page(props: ComponentProps) {
  const params = await props.params;

  const { lang } = params;

  const data = await getPrivacyPolicyContent(lang);

  return (
    <div className="custom-em flex justify-center bg-white py-16 text-black">
      <Header initTextWhite={false} />
      <MdBanner content={data?.markdownContent?.content} />
    </div>
  );
}
