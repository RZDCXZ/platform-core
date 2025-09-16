import { Header } from "src/components/header";
import MdBanner from "src/components/md-banner";
import { getDictionary } from "src/dictionaries";
import { getUserAgreementContent } from "src/features/user-agreement";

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
  const dict = await getDictionary(lang);

  return {
    title: dict["User Agreement Page Title"],
    description: dict["User Agreement Page Description"],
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
