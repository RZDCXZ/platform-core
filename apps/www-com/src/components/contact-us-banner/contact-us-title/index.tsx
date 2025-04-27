"use client";

import { useEffect, useState } from "react";

import MagicWords from "src/components/magic-words";
import { useWindowSizeContext } from "src/contexts";

interface ComponentProps {
  lang: string;
}

export function ContactUsTitle({ lang }: ComponentProps) {
  const { scale } = useWindowSizeContext();
  const [bannerHeight, setBannerHeight] = useState(146);
  useEffect(() => {
    setBannerHeight(146 * (scale || 1));
  }, [scale]);
  return (
    <div className="w-full flex flex-col justify-start items-center">
      <div className="h-[60px]" />
      <div
        className=" customMobile:hidden w-full overflow-hidden"
        style={{ height: bannerHeight }}
      >
        <div
          className="w-full h-full flex flex-col justify-start items-center"
          style={{ scale, transformOrigin: "center" }}
        >
          <div className="h-[66px]" />
          <div className="h-[81px] flex-shrink-0">
            {lang === "en" ? (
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
