"use client";

import { useEffect, useState } from "react";
import MagicWords from "src/components/magic-words";
import { useWindowSizeContext } from "src/contexts";

import { LANGUAGES, useLang } from "src/lib/i18n";
import CharacterCarousel from "./characters-carousel";
import { imageList } from "./data";

export function ProductCharacterDesktop() {
  const lang = useLang();
  const { scale } = useWindowSizeContext();

  const [bannerHeight, setBannerHeight] = useState(892);

  useEffect(() => {
    setBannerHeight(892 * (scale || 1));
  }, [scale]);

  return (
    <div
      className="customMobile:hidden w-full overflow-hidden bg-white text-center font-semibold text-black"
      style={{ height: bannerHeight }}
    >
      <div
        className="flex flex-col items-center justify-center"
        style={{ transform: `scale(${scale})`, transformOrigin: "top center" }}
      >
        <div className="h-4" />

        {lang === LANGUAGES.EN ? (
          <>
            <div>
              <MagicWords
                delay={0.02}
                fontSize={60}
                fromColor="black"
                lineHeight={66}
                text="A wonderful backstory"
              />
              <div className="flex items-center justify-center">
                <MagicWords
                  delay={0.02}
                  fontSize={60}
                  fromColor="black"
                  lineHeight={66}
                  text="behind"
                  totalDelay={0.44}
                />
                <div className="w-3" />
                <MagicWords
                  className="-mt-6 flex w-full items-center justify-start"
                  delay={0.02}
                  displayType="block"
                  endColor="#ff3c00"
                  fontFamily="caveat"
                  fontSize={120}
                  lineHeight={120}
                  text="Every Character"
                  totalDelay={0.58}
                />
              </div>
            </div>

            <div className="h-4" />

            <div className="w-[1320px] text-2xl font-light leading-8">
              <div>
                Each classic character within Bubblepal comes to life with
                captivating voices and rich, immersive backstories. Dive into a
                universe of enchanting tales and beloved personalities,
              </div>
              <div>
                or let your imagination soar by crafting your very own custom
                doll character.
              </div>
            </div>
            <div className="h-[34px]" />
          </>
        ) : (
          <>
            <div>
              <MagicWords
                delay={0.05}
                fontSize={60}
                fromColor="black"
                lineHeight={66}
                text="每一个角色的背后"
              />
              <div className="flex items-center justify-center">
                <MagicWords
                  delay={0.05}
                  fontSize={60}
                  fromColor="black"
                  lineHeight={66}
                  text="都是一段"
                  totalDelay={0.45}
                />
                <div className="w-2" />
                <div>
                  <MagicWords
                    className="flex w-full items-center justify-start font-normal"
                    delay={0.05}
                    displayType="linear"
                    endColor="#EC655C"
                    fontFamily="Muyao"
                    fontSize={105}
                    lineHeight={120}
                    marginX="-14"
                    text="奇妙的旅程"
                    totalDelay={0.7}
                  />
                </div>
              </div>
            </div>

            <div className="h-4" />

            <div className="w-[10200px] text-2xl font-light leading-8">
              <div>
                支持众多角色，每个角色不仅仅是形象和声音的变化，在背后更是拥有着不同故事与性格。
              </div>
              <div>
                当然，你还可以通过自主创建的方式来定义属于你自己的玩偶人设。
              </div>
            </div>
            <div className="h-[34px]" />
          </>
        )}
        <CharacterCarousel direction="left" images={imageList.slice(0, 10)} />
        <CharacterCarousel direction="right" images={imageList.slice(10)} />
        <div className="h-[140px]" />
      </div>
    </div>
  );
}
