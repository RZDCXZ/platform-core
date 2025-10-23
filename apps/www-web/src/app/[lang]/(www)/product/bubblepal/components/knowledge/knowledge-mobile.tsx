"use client";

import { useEffect, useState } from "react";
import MagicWords from "src/components/magic-words";
import { useWindowSizeContext } from "src/contexts";
import { LANGUAGES, useLang } from "src/lib/i18n";

export function ProductKnowledgeMobile() {
  const lang = useLang();
  const { scale } = useWindowSizeContext();
  const [bannerHeight, setBannerHeight] = useState(670);
  useEffect(() => {
    setBannerHeight(670 * (scale || 1));
  }, [scale]);
  return (
    <div
      className="customDesktop:hidden w-full overflow-hidden bg-[url('/assets/product-knowledge-mobile-banner-bg.png')] bg-cover bg-center bg-no-repeat"
      style={{ height: bannerHeight }}
    >
      <div
        className="flex size-full flex-col items-center justify-start text-[13px] font-light leading-[18px] text-white"
        style={{ transform: `scale(${scale})`, transformOrigin: "top" }}
      >
        <div className="h-12" />
        {lang === LANGUAGES.EN ? (
          <>
            <MagicWords
              delay={0.05}
              displayType="block"
              fontFamily="Caveat"
              fontSize={70}
              lineHeight={70}
              text="Curiosity"
            />
            <div className="h-1" />
            <MagicWords
              delay={0.05}
              fontSize={24}
              fromColor="white"
              lineHeight={30}
              text="to infinity and beyond!"
              totalDelay={0.5}
            />
            <div className="h-2" />
            <div>Bubblepal can answer all your whys and</div>
            <div>become a &quot;super encyclepedia&quot; around you</div>
          </>
        ) : (
          <>
            <MagicWords
              className="flex items-center justify-center"
              delay={0.05}
              displayType="linear"
              fontFamily="Muyao"
              fontSize={50}
              lineHeight={50}
              marginX="-6"
              text="尽情去探索"
            />
            <MagicWords
              delay={0.05}
              fontSize={30}
              fromColor="white"
              lineHeight={40}
              text="你对这个世界的好奇"
              totalDelay={0.5}
            />
            <div className="h-2" />
            <div>BubblePal 可以解答你所有的为什么，</div>
            <div>做你身边的「超级百科」。</div>
          </>
        )}
      </div>
    </div>
  );
}
