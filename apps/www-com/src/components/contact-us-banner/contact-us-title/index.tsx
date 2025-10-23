"use client";

import { useEffect, useState } from "react";
import MagicWords from "src/components/magic-words";
import { useWindowSizeContext } from "src/contexts";
import { LANGUAGES, useLang } from "src/lib/i18n";

export function ContactUsTitle() {
  const lang = useLang();
  const { scale } = useWindowSizeContext();
  const [bannerHeight, setBannerHeight] = useState(146);
  useEffect(() => {
    setBannerHeight(146 * (scale || 1));
  }, [scale]);
  return (
    <div className="flex w-full flex-col items-center justify-start">
      <div className="h-[60px]" />
      <div
        className="customMobile:hidden w-full overflow-hidden"
        style={{ height: bannerHeight }}
      >
        <div
          className="flex size-full flex-col items-center justify-start"
          style={{ transform: `scale(${scale})`, transformOrigin: "center" }}
        >
          <div className="h-[66px]" />
          <div className="h-[81px] shrink-0">
            {lang === LANGUAGES.EN ? (
              <MagicWords
                delay={0.05}
                fontSize={75}
                fromColor="black"
                lineHeight={81}
                text="Contact US"
              />
            ) : (
              <MagicWords
                delay={0.05}
                fontSize={54}
                fromColor="black"
                lineHeight={66}
                text="联系我们"
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
