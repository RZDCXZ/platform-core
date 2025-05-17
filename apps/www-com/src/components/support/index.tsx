import { SupportContent, SupportContentWithMobile } from "./support-content";
import { SupportTitle, SupportTitleWithMobile } from "./support-title";

import type { FaqSection } from "src/features/pms";

interface ComponentProps {
  lang: string;
  dict: any;
  supportData: FaqSection[];
}

export default function SupportBanner({
  lang,
  dict,
  supportData,
}: ComponentProps) {
  return (
    <div className="custom-em flex w-full justify-center text-[20px]">
      <div className="customDesktop:contents hidden">
        <div className="flex size-full flex-col items-center justify-center">
          <SupportTitle dict={dict} lang={lang} />
          <SupportContent dict={dict} lang={lang} supportData={supportData} />
        </div>
      </div>

      <div className="customMobile:block hidden">
        <div className="flex size-full flex-col items-center justify-center">
          <SupportTitleWithMobile dict={dict} lang={lang} />
          <SupportContentWithMobile
            dict={dict}
            lang={lang}
            supportData={supportData}
          />
        </div>
      </div>
    </div>
  );
}
