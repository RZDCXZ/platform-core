import { mergeObject } from "@repo/ts-utils/object";
import { Header } from "src/components/header";
import { getCocomateData } from "./action";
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

  const cocomatePrimary = await getCocomateData(lang);
  const cocomateSecondary = await getCocomateData(
    lang === "zh" ? "en" : "zh",
  );
  const cocomateDefault = {
    hero: {
      videoUrl: "https://s3.z-aliyun-stage.36node.com/haivivi-dev/portal/resources/1756973012273_09840576.mp4",
    },
  };
  const mergeCocomate = mergeObject(
    cocomateDefault,
    cocomateSecondary,
    cocomatePrimary,
  );
  return (
    <div>
      <Header initTextWhite={false} lang={lang} />
      <HeroBanner lang={lang} videoUrl={mergeCocomate.hero.videoUrl} />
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
