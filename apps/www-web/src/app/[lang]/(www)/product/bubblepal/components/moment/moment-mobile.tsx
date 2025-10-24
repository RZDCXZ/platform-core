"use client";

import { useEffect, useState } from "react";
import MagicWords from "src/components/magic-words";
import { useWindowSizeContext } from "src/contexts";
import { LANGUAGES, useLang } from "src/lib/i18n";

export function ProductMomentMobile() {
  const lang = useLang();
  const { scale } = useWindowSizeContext();
  const [bannerHeight, setBannerHeight] = useState(670);
  useEffect(() => {
    setBannerHeight(670 * (scale || 1));
  }, [scale]);
  return (
    <div
      className="customDesktop:hidden w-full overflow-hidden bg-[url('/assets/product-moment-mobile-banner-bg.png')] bg-cover bg-bottom bg-no-repeat"
      style={{ height: bannerHeight }}
    >
      <div
        className={`flex size-full flex-col items-center justify-start font-normal text-black ${lang === LANGUAGES.EN ? "text-[13px] font-light leading-[18px]" : "text-base leading-6"}`}
        style={{ transform: `scale(${scale})`, transformOrigin: "top" }}
      >
        {lang === LANGUAGES.EN ? (
          <>
            <div className="h-12 shrink-0" />
            <MagicWords
              delay={0.05}
              fontSize={24}
              fromColor="black"
              lineHeight={40}
              text="Sharing"
            />
            <div className="-mt-4 flex w-full items-end justify-center">
              <MagicWords
                className="-mb-1 flex items-center justify-center"
                delay={0.05}
                displayType="block"
                fontFamily="Caveat"
                fontSize={44}
                lineHeight={56}
                text="Unforgettable"
                totalDelay={0.4}
              />
              <div className="w-3 shrink-0" />
              <MagicWords
                className="flex items-center justify-center font-bold"
                delay={0.05}
                fontSize={24}
                fromColor="black"
                lineHeight={40}
                text="Moments"
                totalDelay={1.1}
              />
            </div>
            <div>Each of your doll friends s equipped</div>
            <div>with long-term bionic memory capabilities,</div>
            <div>enabling them to remember your name,</div>
            <div>preferences,and every little detail of your interactions.</div>
          </>
        ) : (
          <>
            <div className="h-12 shrink-0" />
            <MagicWords
              delay={0.05}
              fontSize={30}
              fromColor="black"
              lineHeight={40}
              text="拥有共同的记忆"
            />
            <div className="mb-2 mt-1 flex w-full items-end justify-center">
              <MagicWords
                className="flex items-center justify-center font-bold"
                delay={0.05}
                fontSize={30}
                fromColor="black"
                lineHeight={40}
                text="一同创造"
                totalDelay={0.4}
              />
              <div className="w-1 shrink-0" />
              <MagicWords
                className="-mb-2 flex items-center justify-center"
                delay={0.05}
                displayType="linear"
                fontFamily="Muyao"
                fontSize={50}
                lineHeight={50}
                marginX="-6"
                text="美好的回忆"
                totalDelay={0.65}
              />
            </div>
            <div>你的每个玩偶朋友，都拥有长期的仿生记忆能力</div>
            <div>记得你的名字与喜好，和你们之间的点点滴滴</div>
          </>
        )}
      </div>
    </div>
  );
}
