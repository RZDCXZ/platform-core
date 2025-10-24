"use client";

import { t } from "@lingui/macro";
import Image from "next/image";
import { useEffect, useState } from "react";
import { useWindowSize } from "react-use";
import MagicWords from "src/components/magic-words";
import { MOBILE_MAX_WIDTH } from "src/config";
import { LANGUAGES, useLang } from "src/lib/i18n";

export function AboutUsContentMobile() {
  const lang = useLang();
  const { width } = useWindowSize();
  const [scale, setScale] = useState(1);
  const leadingBase = lang === LANGUAGES.EN ? 20 : 24;
  const [fontSize, setFontSize] = useState(1);
  const [leading, setLeading] = useState(`${leadingBase}px`);
  const titleFont = lang === LANGUAGES.EN ? 18 : 20;
  const titleLeading = lang === LANGUAGES.EN ? 24 : 30;
  const titleContentMargin = lang === LANGUAGES.EN ? "h-[16px]" : "h-[8px]";
  const padding1 = lang === LANGUAGES.EN ? "h-[40px]" : "h-[48px]";
  useEffect(() => {
    const ratio = Math.min(1, width / (MOBILE_MAX_WIDTH - 32));
    setScale(ratio);
    const baseFontSize = lang === LANGUAGES.EN ? 14 : 16;
    setLeading(`${leadingBase * ratio}px`);
    setFontSize(baseFontSize * ratio);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- 历史遗留问题
  }, [width]);

  const paragraph1 = t`陪伴是\n最好的答案`.split("\n");

  const paragraph2 = t`向每一个鲜艳的生命\n招手问好`.split("\n");

  const content1 =
    t`科技的持续进步帮我们高效解决了太多问题，\n却似乎遗忘了陪伴所带来的乐趣。`.split(
      "\n",
    );
  const content2 =
    t`六年之后，正如 HAIVIVI 的名字，\n公司希望通过新科技打造独特而又美好的玩具产品，\n向每一个鲜艳的生命（vivid）招手问好（hai!），\n陪伴他们在成长之旅中探索未知的乐趣，发挥想象，\n最终抵达心灵深处的情感共鸣。`.split(
      "\n",
    );
  return (
    <div className="customDesktop:hidden flex w-full flex-col items-center justify-center bg-white text-black">
      <div className={padding1} />
      <div
        className="grid w-full gap-x-[128px] gap-y-[16px]"
        style={{ transform: `scale(${scale})`, transformOrigin: "top" }}
      >
        <div className="flex flex-col items-center justify-center">
          <div className="" style={{ animationDelay: "1.5s" }}>
            <div
              className={`text-[32px] font-bold leading-[40px] ${lang === LANGUAGES.EN ? "font-poppins" : "font-sans"} `}
            >
              {paragraph1.map((line) => (
                <MagicWords
                  className="flex w-full items-center justify-center font-bold"
                  delay={0.05}
                  fontSize={titleFont}
                  fromColor="black"
                  key={line}
                  lineHeight={titleLeading}
                  text={line}
                  totalDelay={1}
                />
              ))}
            </div>
            <div className={titleContentMargin} />
            <div
              className={`${lang === LANGUAGES.EN ? "font-poppins font-light" : "font-sans"} text-nowrap text-center`}
            >
              {content1.map((line, index) => (
                <div
                  key={`${index + 1}`}
                  style={{ fontSize, lineHeight: leading }}
                >
                  {line}
                </div>
              ))}
            </div>
          </div>
        </div>
        <div className="flex items-center justify-center">
          <div className="" style={{ animationDelay: "1.2s" }}>
            <Image
              alt="snap 1"
              height={200}
              src="/assets/about-us/about-us-snap1.svg"
              width={304}
            />
          </div>
        </div>
        <div className={lang === LANGUAGES.EN ? "h-[8px]" : "h-[16px]"} />
        <div className="flex flex-col items-center justify-center">
          <div className="" style={{ animationDelay: "1.5s" }}>
            <div
              className={`text-[32px] font-bold leading-[40px] ${lang === LANGUAGES.EN ? "font-poppins" : "font-sans"} `}
            >
              {paragraph2.map((line) => (
                <MagicWords
                  className="flex w-full items-center justify-center font-bold"
                  delay={0.05}
                  fontSize={titleFont}
                  fromColor="black"
                  key={line}
                  lineHeight={titleFont + 4}
                  text={line}
                  totalDelay={1}
                />
              ))}
            </div>
            <div className={titleContentMargin} />
            <div
              className={`text-[15px] leading-[24px] ${lang === LANGUAGES.EN ? "font-poppins font-light" : "font-sans"} text-nowrap text-center`}
            >
              {content2.map((line, index) => (
                <div key={`${index + 1}`} style={{ fontSize }}>
                  {line}
                </div>
              ))}
            </div>
          </div>
        </div>
        <div
          className={`flex items-center justify-center ${lang === LANGUAGES.ZH && "pt-[8px]"}`}
        >
          <div className="" style={{ animationDelay: "1.2s" }}>
            <Image
              alt="snap 2"
              height={200}
              src="/assets/about-us/about-us-snap2.svg"
              width={304}
            />
          </div>
        </div>
      </div>
      <div className="h-[96px]" />
    </div>
  );
}
