"use client";

import { t } from "@lingui/macro";
import MagicWords from "src/components/magic-words";
import { LANGUAGES, useLang } from "src/lib/i18n";
import { cn } from "src/lib/utils";

export function TopicMobile() {
  const lang = useLang();
  return (
    <div
      className={cn(
        "flex h-[min(155.58vw,669px)] w-full flex-col items-center justify-start bg-[url('/assets/cocomate/topic-mobile-bg.jpg')] bg-cover bg-center bg-no-repeat pt-[min(10.47vw,45px)] sm:hidden",
        { "pt-[min(12.47vw,50px)]": lang === LANGUAGES.EN },
      )}
    >
      <div className="text-[min(15.81vw,68px)] leading-[1.28]">
        <MagicWords
          delay={0.05}
          fontSize={1}
          fromColor={lang === LANGUAGES.EN ? "#2CADE4" : "black"}
          endColor={lang === LANGUAGES.EN ? "#EC655C" : "black"}
          middleColor={lang === LANGUAGES.EN ? "#8684DC" : "black"}
          displayType={lang === LANGUAGES.EN ? "triple" : "none"}
          fontFamily={
            lang === LANGUAGES.EN ? "Caveat" : '"Muyao-Softbrush", "Muyao"'
          }
          lineHeight={1.28}
          unit="em"
          text={t`主题世界`}
          marginX="-0.275_0,-0.283_0,-0.283_0,-0.275_0"
          className={cn("flex w-full items-center justify-start font-normal", {
            "mb-3": lang === LANGUAGES.EN,
          })}
        />
      </div>
      <div
        className={`-mt-[min(6.98vw,30px)] text-[min(15.81vw,68px)] leading-[1.28] ${lang === LANGUAGES.EN ? "hidden" : "block"}`}
      >
        <MagicWords
          delay={0.05}
          fontSize={1}
          fromColor="black"
          fontFamily={'"Muyao-Softbrush", "Muyao"'}
          lineHeight={1.22}
          unit="em"
          text={t`一触即发`}
          totalDelay={0.45}
          marginX="1.1_0,-0.283_0,-0.283_0,-0.275_0"
          className="flex w-full items-center justify-start font-normal"
        />
      </div>
      <div className="-mt-[min(2.79vw,12px)] text-center text-[min(3.72vw,16px)] font-light leading-[1.5] text-black">
        {t`不知道聊什么？主题卡给你思路`}
        <br />
        {t`拓宽想象力的边界，和你永远有得聊`}
      </div>
    </div>
  );
}
