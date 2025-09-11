import { TopicDesktop } from "./topic-desktop";
import { TopicMobile } from "./topic-mobile";

export function TopicBanner({ lang }: { lang: string }) {
  return (
    <>
      <TopicDesktop lang={lang} />
      <TopicMobile />
    </>
  );
}
