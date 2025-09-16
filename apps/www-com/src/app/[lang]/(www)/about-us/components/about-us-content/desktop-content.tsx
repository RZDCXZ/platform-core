"use client";

import { t } from "@lingui/macro";
import Image from "next/image";
import { useEffect, useState } from "react";
import { useWindowSize } from "react-use";
import MagicWords from "src/components/magic-words";
import { LANGUAGES, useLang } from "src/lib/i18n";

export function AboutUsContentDesktop() {
  const lang = useLang();
  const { width } = useWindowSize();
  const [scale, setScale] = useState(1);

  const [_, setFontSize] = useState(1);

  useEffect(() => {
    setScale(Math.min(1, width / 1920));
    setFontSize(Math.min(24, 24 * (width / 1920)));
  }, [width]);

  const paragraph1 = t`陪伴是\n最好的答案`.split("\n");

  const paragraph2 = t`向每一个鲜艳的生命\n招手问好`.split("\n");
  const contentLineHeight = lang === LANGUAGES.EN ? 36 : 42;
  const topMargin =
    lang === LANGUAGES.EN ? Math.floor(156 * scale) : Math.floor(178 * scale);
  const bottomMargin = Math.floor(240 * scale);
  const padding = lang === LANGUAGES.EN ? 264 : 292;
  const yGap = lang === LANGUAGES.EN ? "gap-y-[156px]" : "gap-y-[178px]";
  const xGapClass = lang === LANGUAGES.EN ? "gap-x-[120px]" : "gap-x-[189px]";
  const xGap = 189;
  const titleFontSize = lang === LANGUAGES.EN ? 33 : 32;

  return (
    <div className="customMobile:hidden flex flex-col items-center justify-center bg-white text-black">
      <div style={{ height: topMargin }} />
      <div
        className={`max-w-(--breakpoint-desktop) grid w-full grid-cols-2 ${xGapClass} ${yGap} px-[264px]`}
        style={{ columnGap: xGap * scale, padding: `0 ${padding * scale}px` }}
      >
        <div className="flex items-start justify-center">
          <div className="w-full" style={{ animationDelay: "1.5s" }}>
            <pre
              className={`text-[32px] font-bold leading-[40px] ${lang === LANGUAGES.EN ? "font-poppins" : "font-sans"} `}
            >
              {paragraph1.map((line, index) => (
                <MagicWords
                  className="flex items-center justify-start font-bold"
                  delay={0.05}
                  fontSize={titleFontSize * scale}
                  fromColor="black"
                  key={line}
                  lineHeight={48 * scale}
                  text={line}
                  totalDelay={0.25 + 0.5 * index}
                />
              ))}
            </pre>
            <div className="h-[24px]" />
            <pre
              className={`leading-[36px] ${lang === LANGUAGES.EN ? "font-poppins font-light" : "font-sans"}`}
              style={{
                fontSize: 24 * scale,
                lineHeight: `${contentLineHeight * scale}px`,
              }}
            >
              {t`科技的持续进步帮我们高效解决了太多问题，\n却似乎遗忘了陪伴所带来的乐趣。`}
            </pre>
          </div>
        </div>
        <div className="flex items-center justify-center">
          <div className="" style={{ animationDelay: "1.2s" }}>
            <Image
              alt="snap 1"
              height={396}
              src="/assets/about-us/about-us-snap1.svg"
              width={600}
            />
          </div>
        </div>
        <div className="flex items-start justify-center">
          <div className="" style={{ animationDelay: "1.2s" }}>
            <Image
              alt="snap 2"
              height={396}
              src="/assets/about-us/about-us-snap2.svg"
              width={600}
            />
          </div>
        </div>
        <div className="flex items-start justify-center">
          <div className="" style={{ animationDelay: "1.5s" }}>
            <pre
              className={`text-[32px] font-bold leading-[40px] ${lang === LANGUAGES.EN ? "font-poppins" : "font-sans"} `}
            >
              {paragraph2.map((line, index) => (
                <MagicWords
                  className="flex items-center justify-start font-bold"
                  delay={0.05}
                  fontSize={titleFontSize * scale}
                  fromColor="black"
                  key={line}
                  lineHeight={48 * scale}
                  text={line}
                  totalDelay={0.5 + 0.5 * index}
                />
              ))}
            </pre>
            <div className="h-[24px]" />
            <pre
              className={`text-[24px] leading-[36px] ${lang === LANGUAGES.EN ? "font-poppins font-light" : "font-sans"}`}
              style={{
                fontSize: 24 * scale,
                lineHeight: `${contentLineHeight * scale}px`,
              }}
            >
              {t`六年之后，正如 HAIVIVI 的名字，\n公司希望通过新科技打造独特而又美好的玩具产品，\n向每一个鲜艳的生命（vivid）招手问好（hai!），\n陪伴他们在成长之旅中探索未知的乐趣，发挥想象，\n最终抵达心灵深处的情感共鸣。`}
            </pre>
          </div>
        </div>
      </div>
      <div style={{ height: bottomMargin }} />
    </div>
  );
}
