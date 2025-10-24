"use client";

import { useEffect, useState } from "react";
import MagicWords from "src/components/magic-words";
import { useWindowSizeContext } from "src/contexts";

import { LANGUAGES, useLang } from "src/lib/i18n";
import CharacterCarousel from "./characters-carousel";
import { imageList } from "./data";

export function ProductCharacterMobile() {
  const lang = useLang();
  const { scale } = useWindowSizeContext();
  const [bannerHeight, setBannerHeight] = useState(586);
  useEffect(() => {
    setBannerHeight(586 * (scale || 1));
  }, [scale]);
  return (
    <div
      className="customDesktop:hidden w-full overflow-hidden bg-white"
      style={{ height: bannerHeight }}
    >
      <div
        className="flex size-full flex-col items-center justify-start text-[13px] font-light leading-[18px] text-black"
        style={{ transform: `scale(${scale})`, transformOrigin: "center" }}
      >
        {lang === LANGUAGES.EN ? (
          <>
            {" "}
            <MagicWords
              delay={0.05}
              fontSize={24}
              fromColor="black"
              lineHeight={30}
              text="Wonderful journey"
            />
            <MagicWords
              delay={0.05}
              fontSize={24}
              fromColor="black"
              lineHeight={30}
              text="behind"
              totalDelay={0.9}
            />
            <MagicWords
              delay={0.05}
              displayType="block"
              fontFamily="Caveat"
              fontSize={50}
              lineHeight={50}
              text="Every character"
              totalDelay={1.25}
            />
            <div className="h-2" />
            <div>Supports multiple classic characters,</div>
            <div>each character not only changes in image and voice,</div>
            <div>There are even different stories and</div>
            <div>characters behind them.</div>
            <div>Of course, you can also create</div>
            <div>your own to define your own doll character.</div>
          </>
        ) : (
          <>
            <MagicWords
              delay={0.05}
              fontSize={30}
              fromColor="black"
              lineHeight={40}
              text="每一个角色的背后"
            />
            <MagicWords
              delay={0.05}
              fontSize={30}
              fromColor="black"
              lineHeight={40}
              text="都是一段"
              totalDelay={0.45}
            />
            <MagicWords
              className="flex items-center justify-center"
              delay={0.05}
              displayType="block"
              fontFamily="Muyao"
              fontSize={50}
              lineHeight={50}
              marginX="-6"
              text="奇妙的旅程"
              totalDelay={0.7}
            />

            <div className="h-2" />
            <div className="text-center">
              <div>支持众多角色，每个角色不仅仅是形象和声音的变化，</div>
              <div>在背后更是拥有着不同故事与性格。</div>
              <div>
                当然，你还可以通过自主创建的方式来定义属于你自己的玩偶人设。
              </div>
            </div>
          </>
        )}
        <div className="h-7" />
        <CharacterCarousel
          direction="left"
          images={imageList.slice(0, 7)}
          mobile
        />
        <div className="h-2" />
        <CharacterCarousel
          direction="right"
          images={imageList.slice(7, 14)}
          mobile
        />
        <div className="h-2" />
        <CharacterCarousel
          direction="left"
          images={imageList.slice(14)}
          mobile
        />
      </div>
    </div>
  );
}
