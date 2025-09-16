import { SupportContentWithDesktop } from "./support-content/desktop-content";
import { SupportContentWithMobile } from "./support-content/mobile-content";
import { SupportTitleWithDesktop } from "./support-title/desktop-title";
import { SupportTitleWithMobile } from "./support-title/mobile-title";

import type { FaqSection } from "src/features/support";

interface ComponentProps {
  dict: any;
  supportContent?: FaqSection[];
}

export default function SupportBanner({
  dict,
  supportContent,
}: ComponentProps) {

  return (
    <div className="custom-em flex w-full justify-center text-[20px]">
      <div className="customDesktop:contents hidden">
        <div className="flex size-full flex-col items-center justify-center">
          <SupportTitleWithDesktop dict={dict} />
          <SupportContentWithDesktop
            dict={dict}
            supportContent={supportContent}
          />
        </div>
      </div>

      <div className="customMobile:block hidden">
        <div className="flex size-full flex-col items-center justify-center">
          <SupportTitleWithMobile dict={dict} />
          <SupportContentWithMobile
            dict={dict as any}
            supportContent={supportContent}
          />
        </div>
      </div>
    </div>
  );
}
