import type { FaqSection } from "src/features/pms";

import { SupportContent, SupportContentWithMobile } from "./support-content";
import { SupportTitle, SupportTitleWithMobile } from "./support-title";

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
    <div className="text-[20px] custom-em w-full flex justify-center">
      <div className="hidden customDesktop:contents">
        <div className="w-full h-full flex flex-col justify-center items-center">
          <SupportTitle dict={dict} lang={lang} />
          <SupportContent dict={dict} lang={lang} supportData={supportData} />
        </div>
      </div>

      <div className="hidden customMobile:block">
        <div className="w-full h-full flex flex-col justify-center items-center">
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
