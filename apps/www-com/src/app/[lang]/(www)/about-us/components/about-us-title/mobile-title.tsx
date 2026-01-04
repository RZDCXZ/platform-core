"use client";

import { t } from "@lingui/macro";
import Image from "next/image";
import MagicWords from "src/components/magic-words";
import { useWindowSizeContext } from "src/contexts";
import { LANGUAGES, useLang } from "src/lib/i18n";

interface ComponentProps {
  imageUrl?: string;
}

export function AboutUsTitleMobile({ imageUrl }: ComponentProps) {
  const lang = useLang();
  const { scale } = useWindowSizeContext();
  const title = t`关于我们`;
  const titleFontSize = lang === LANGUAGES.EN ? 32 : 30;
  const subTitle =
    lang === LANGUAGES.EN
      ? t`致力于打造全新游戏体验的玩具公司`.split("\n")
      : [t`致力于打造全新游戏体验的玩具公司`];
  const subTitleFontSize = lang === LANGUAGES.EN ? 14 : 16;
  const subLeading =
    lang === LANGUAGES.EN ? "leading-[20px]" : "leading-[24px]";
  return (
    <div className="customDesktop:hidden flex w-full flex-col items-center justify-start bg-white text-black">
      <div className="h-[124px]" />
      <div
        className={`font-bold leading-[40px] ${lang === LANGUAGES.EN ? "text-[50px]" : "text-[40px]"} `}
        style={{ transform: `scale(${scale})`, transformOrigin: "center" }}
      >
        <MagicWords
          className="flex items-center justify-start leading-[40px]"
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
        className={`w-full text-center text-[16px] leading-[20px] ${lang === LANGUAGES.EN ? "font-light" : ""} `}
        style={{ transform: `scale(${scale})`, animationDelay: "500ms" }}
      >
        {subTitle.map((line) => (
          <div
            className={`text-nowrap ${subLeading}`}
            key={line}
            style={{ fontSize: (scale || 1) * subTitleFontSize }}
          >
            {line}
          </div>
        ))}
      </div>
      <div className="h-6" />
      <Image
        alt="about us"
        className="px-6"
        height={400}
        src={imageUrl || "/assets/about-us/about-us-main-mobile.svg"}
        style={{ animationDelay: "1s" }}
        width={1080}
      />
    </div>
  );
}
