"use client";

import { useEffect, useState } from "react";

import { t } from "@lingui/macro";
import Image from "next/image";
import { useWindowSize } from "react-use";

import MagicWords from "src/components/magic-words";
import { MOBILE_MAX_WIDTH } from "src/config";

interface ComponentProps {
  lang: string;
}

export function AboutUsContentMobile({ lang }: ComponentProps) {
  const { width } = useWindowSize();
  const [scale, setScale] = useState(1);
  const leadingBase = lang === "en" ? 20 : 24;
  const [fontSize, setFontSize] = useState(1);
  const [leading, setLeading] = useState(`${leadingBase}px`);
  const titleFont = lang === "en" ? 18 : 20;
  const titleLeading = lang === "en" ? 24 : 30;
  const titleContentMargin = lang === "en" ? "h-[16px]" : "h-[8px]";
  const padding1 = lang === "en" ? "h-[40px]" : "h-[48px]";
  useEffect(() => {
    const ratio = Math.min(1, width / (MOBILE_MAX_WIDTH - 32));
    setScale(ratio);
    const baseFontSize = lang === "en" ? 14 : 16;
    setLeading(`${leadingBase * ratio}px`);
    setFontSize(baseFontSize * ratio);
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
    <div className="customDesktop:hidden w-full flex flex-col justify-center items-center bg-white text-black">
      <div className={padding1} />
      <div
        className="grid w-full gap-x-[128px] gap-y-[16px]"
        style={{ scale, transformOrigin: "top" }}
      >
        <div className="flex flex-col justify-center items-center">
          <div className="" style={{ animationDelay: "1.5s" }}>
            <div
              className={`text-[32px] leading-[40px] font-bold ${lang === "en" ? "font-poppins" : "font-sans"} `}
            >
              {paragraph1.map((line) => {
                return (
                  <MagicWords
                    className="w-full flex justify-center items-center font-bold"
                    delay={0.05}
                    fontSize={titleFont}
                    fromColor="black"
                    key={line}
                    lineHeight={titleLeading}
                    text={line}
                    totalDelay={1}
                  />
                );
              })}
            </div>
            <div className={titleContentMargin} />
            <div
              className={`${lang === "en" ? "font-light font-poppins" : "font-sans"} text-center text-nowrap `}
            >
              {content1.map((line, index) => {
                return (
                  <div key={index} style={{ fontSize, lineHeight: leading }}>
                    {line}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
        <div className="flex justify-center items-center">
          <div className="" style={{ animationDelay: "1.2s" }}>
            <Image
              alt="snap 1"
              height={200}
              src="/assets/about-us/about-us-snap1.svg"
              width={304}
            />
          </div>
        </div>
        <div className={lang === "en" ? "h-[8px]" : "h-[16px]"} />
        <div className="flex flex-col justify-center items-center">
          <div className="" style={{ animationDelay: "1.5s" }}>
            <div
              className={`text-[32px] leading-[40px] font-bold ${lang === "en" ? "font-poppins" : "font-sans"} `}
            >
              {paragraph2.map((line) => {
                return (
                  <MagicWords
                    className="w-full flex justify-center items-center font-bold"
                    delay={0.05}
                    fontSize={titleFont}
                    fromColor="black"
                    key={line}
                    lineHeight={titleFont + 4}
                    text={line}
                    totalDelay={1}
                  />
                );
              })}
            </div>
            <div className={titleContentMargin} />
            <div
              className={`text-[15px] leading-[24px] ${lang === "en" ? "font-light font-poppins" : "font-sans"} text-center text-nowrap`}
            >
              {content2.map((line, index) => {
                return (
                  <div key={index} style={{ fontSize }}>
                    {line}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
        <div
          className={`flex justify-center items-center ${lang === "zh" && "pt-[8px]"}`}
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
