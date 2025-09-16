"use client";

import { useEffect, useState } from "react";
import MagicWords from "src/components/magic-words";
import { useWindowSizeContext } from "src/contexts";

import { LANGUAGES } from "src/lib/i18n";
import CharacterCarousel from "./characters-carousel";
import { imageList } from "./data";

interface ComponentProps {
  lang?: string;
}
export function ProductCharacter({ lang }: ComponentProps) {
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
        style={{ scale, transformOrigin: "top center" }}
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

export function ProductCharacterMobile({ lang }: ComponentProps) {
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
        style={{ scale, transformOrigin: "center" }}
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
