import { FaqSection } from "src/features/support";
import { SupportContentWithDesktop } from "./desktop-content";
import { SupportContentWithMobile } from "./mobile-content";

interface ComponentProps {
  lang: string;
  supportContent?: FaqSection[];
}

export function SupportContentBanner({ supportContent }: ComponentProps) {
  return (
    <>
      <SupportContentWithDesktop supportContent={supportContent} />
      <SupportContentWithMobile supportContent={supportContent} />
    </>
  );
}
