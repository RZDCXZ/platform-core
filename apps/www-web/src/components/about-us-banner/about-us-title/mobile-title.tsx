"use client";

import { t } from "@lingui/macro";
import Image from "next/image";

import MagicWords from "src/components/magic-words";
import { useWindowSizeContext } from "src/contexts";

interface ComponentProps {
  lang: string;
  imageUrl?: string;
}

export function AboutUsTitleMobile({ lang, imageUrl }: ComponentProps) {
  const { scale } = useWindowSizeContext();
  const title = t`关于我们`;
  const titleFontSize = lang === "en" ? 32 : 30;
  const subTitle =
    lang === "en"
      ? t`致力于打造全新游戏体验的玩具公司`.split("\n")
      : [t`致力于打造全新游戏体验的玩具公司`];
  const subTitleFontSize = lang === "en" ? 14 : 16;
  const subLeading = lang === "en" ? "leading-[20px]" : "leading-[24px]";
  return (
    <div className="customDesktop:hidden w-full flex flex-col justify-start items-center bg-white text-black">
      <div className="h-[124px]" />
      <div
        className={` font-bold leading-[40px] ${lang === "en" ? "text-[50px]" : "text-[40px]"} `}
        style={{ scale, transformOrigin: "center" }}
      >
        <MagicWords
          className=" flex justify-start items-center leading-[40px]"
          delay={0.05}
          fontSize={titleFontSize}
          fromColor="black"
          lineHeight={40}
          text={title}
          totalDelay={0}
        />
      </div>
      <div className="h-2" />
      <div
        className={` leading-[20px] text-[16px] w-full text-center ${lang === "en" ? " font-light" : ""} `}
        style={{ scale, animationDelay: "500ms" }}
      >
        {subTitle.map((line) => {
          return (
            <div
              className={`text-nowrap ${subLeading}`}
              key={line}
              style={{ fontSize: (scale || 1) * subTitleFontSize }}
            >
              {line}
            </div>
          );
        })}
      </div>
      <div className="h-6" />
      <Image
        alt="about us"
        className="pl-6 pr-6"
        height={400}
        src={imageUrl || "/assets/about-us/about-us-main-mobile.svg"}
        style={{ animationDelay: "1s" }}
        width={1080}
      />
    </div>
  );
}
