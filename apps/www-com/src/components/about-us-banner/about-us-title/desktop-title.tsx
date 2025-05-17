"use client";

import { t } from "@lingui/macro";
import Image from "next/image";
import MagicWords from "src/components/magic-words";
import { useWindowSizeContext } from "src/contexts";

interface ComponentProps {
  lang: string;
  imageUrl?: string;
}

export function AboutUsTitle({ lang, imageUrl }: ComponentProps) {
  const title = t`关于我们`;
  const { scale } = useWindowSizeContext();
  const mt1 = lang === "en" ? 24 : 32;
  const mt2 = 48;
  const subLeading = lang === "en" ? "leading-[36px]" : "leading-[42px]";
  const titleFontSize = lang === "en" ? 75 : 54;
  const titleLeading = lang === "en" ? 81 : 66;

  return (
    <div className="customMobile:hidden flex w-full flex-col items-center justify-start bg-white text-black">
      <div
        className="flex w-full flex-col items-center justify-center"
        style={{ scale }}
      >
        <div
          className={`font-bold ${lang === "en" ? "text-[75px]" : "text-[54px]"}`}
          style={{
            paddingTop: 124 * (scale || 1),
          }}
        >
          <MagicWords
            className="flex items-center justify-start font-bold"
            delay={0.05}
            fontSize={titleFontSize}
            fromColor="black"
            lineHeight={titleLeading}
            text={title}
            totalDelay={0}
          />
        </div>

        <div
          className={`w-full text-center text-[24px] ${lang === "en" ? "font-light" : ""} ${subLeading}`}
          style={{
            paddingTop: mt1,
          }}
        >
          {t`跃然创新，是一家致力于打造全新游戏体验的玩具公司。`}
        </div>
      </div>

      <Image
        alt="about us"
        className="px-[150px]"
        height={711}
        src={imageUrl || "/assets/about-us/about-us-main.svg"}
        style={{
          animationDelay: "1s",
          padding: `0 ${150 * (scale || 1)}px`,
          transform: `translateY(-${(lang === "en" ? 120 : 100) * (1 - (scale || 1))}px)`,
          paddingTop: mt2 * (scale || 1),
        }}
        width={1920}
      />
    </div>
  );
}
