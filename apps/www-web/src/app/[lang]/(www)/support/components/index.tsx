import { SupportContentWithDesktop } from "./support-content/desktop-content";
import { SupportContentWithMobile } from "./support-content/mobile-content";
import { SupportTitleWithDesktop } from "./support-title/desktop-title";
import { SupportTitleWithMobile } from "./support-title/mobile-title";

import type { FaqSection } from "src/features/support";

interface ComponentProps {
  supportContent?: FaqSection[];
}

export default function SupportBanner({ supportContent }: ComponentProps) {
  return (
    <div className="custom-em flex w-full justify-center text-[20px]">
      <div className="customDesktop:contents hidden">
        <div className="flex size-full flex-col items-center justify-center">
          <SupportTitleWithDesktop />
          <SupportContentWithDesktop supportContent={supportContent} />
        </div>
      </div>

      <div className="customMobile:block hidden">
        <div className="flex size-full flex-col items-center justify-center">
          <SupportTitleWithMobile />
          <SupportContentWithMobile supportContent={supportContent} />
        </div>
      </div>
    </div>
  );
}
