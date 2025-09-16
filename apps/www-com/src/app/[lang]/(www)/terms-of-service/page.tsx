import { Header } from "src/components/header";
import MdBanner from "src/components/md-banner";
import { getTermsOfServiceMarkdownContent } from "src/features/terms-of-service";

interface ComponentProps {
  params: Promise<{
    lang: string;
  }>;
}

export default async function Page(props: ComponentProps) {
  const params = await props.params;

  const { lang } = params;

  const markdownContent = getTermsOfServiceMarkdownContent(lang);

  return (
    <div className="bg-white py-16 text-black" id="terms-service-page">
      <Header initTextWhite={false} />
      <MdBanner content={markdownContent.content} className="max-w-full" />
    </div>
  );
}
