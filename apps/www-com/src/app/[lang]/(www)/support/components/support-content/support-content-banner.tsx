import { FaqSection } from "src/features/support";
import { SupportContentWithDesktop } from "./desktop-content";
import { SupportContentWithMobile } from "./mobile-content";

interface ComponentProps {
  lang: string;
  dict: any;
  supportContent?: FaqSection[];
}

export function SupportContentBanner({
  dict,
  supportContent,
}: ComponentProps) {
  return (
    <>
      <SupportContentWithDesktop
        dict={dict}
        supportContent={supportContent}
      />
      <SupportContentWithMobile
        dict={dict}
        supportContent={supportContent}
      />
    </>
  );
}
