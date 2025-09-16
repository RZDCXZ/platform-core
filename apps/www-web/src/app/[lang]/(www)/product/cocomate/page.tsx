import { Header } from "src/components/header";
import { getCocomateContent } from "src/features/product/cocomate";
import { ApplicationBanner } from "./components/application";
import { CertificationBanner } from "./components/certification";
import { CharacterBanner } from "./components/character";
import { ChatBanner } from "./components/chat";
import { HeroBanner } from "./components/hero";
import { IntelligenceBanner } from "./components/intelligence";
import { NetworkBanner } from "./components/network";
import { SafetyBanner } from "./components/safety";
import { SpecificationBanner } from "./components/specification";
import { TopicBanner } from "./components/topic";

interface ComponentProps {
  params: Promise<{
    lang: string;
  }>;
}

export default async function Page(props: ComponentProps) {
  const params = await props.params;

  const { lang } = params;

  const cocomateContent = await getCocomateContent(lang);
  return (
    <div>
      <Header initTextWhite={false} lang={lang} />
      <HeroBanner hero={cocomateContent?.hero} />
      <CharacterBanner />
      <ChatBanner lang={lang} />
      <NetworkBanner lang={lang} />
      <TopicBanner lang={lang} />
      <IntelligenceBanner lang={lang} />
      <ApplicationBanner />
      <SafetyBanner />
      <CertificationBanner />
      <SpecificationBanner lang={lang} />
    </div>
  );
}
