import { FaqSection } from "src/features/support";
import { SupportContentWithDesktop } from "./desktop-content";
import { SupportContentWithMobile } from "./mobile-content";

interface ComponentProps {
  lang: string;
  dict: any;
  supportContent?: FaqSection[];
}

export function SupportContentBanner({
  lang,
  dict,
  supportContent,
}: ComponentProps) {
  return (
    <>
      <SupportContentWithDesktop
        dict={dict}
        lang={lang}
        supportContent={supportContent}
      />
      <SupportContentWithMobile
        dict={dict}
        lang={lang}
        supportContent={supportContent}
      />
    </>
  );
}
