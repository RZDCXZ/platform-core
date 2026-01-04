"use client";

import Image from "next/image";
import MagicWords from "src/components/magic-words";
import { LANGUAGES, useLang } from "src/lib/i18n";

export function ApplicationMobile() {
  const lang = useLang();
  const imageUrl =
    lang === LANGUAGES.EN
      ? "/assets/cocomate/application-mobile-en.png"
      : "/assets/cocomate/application-mobile-zh.png";

  return (
    <div className="flex w-full flex-col items-center justify-center bg-gradient-to-b from-[#eff9ff] to-[#fffbe0] pb-0 pt-[min(13.06vw,120px)] sm:hidden">
      <div className="mb-[min(8.37vw,36px)] text-[min(6.98vw,30px)] font-bold leading-[min(9.3vw,40px)] text-black">
        <MagicWords
          className={lang === LANGUAGES.EN ? "hidden" : ""}
          delay={0.05}
          fontSize={1}
          fromColor="black"
          fontFamily="Noto Sans SC"
          lineHeight={40 / 30}
          unit="em"
          text="Haivivi APP"
        />
        <MagicWords
          delay={0.05}
          fontSize={1}
          fromColor="black"
          fontFamily="Noto Sans SC"
          lineHeight={40 / 30}
          unit="em"
          text={lang === LANGUAGES.EN ? "Always There" : "常伴常新"}
          totalDelay={0.45}
        />
        {lang === LANGUAGES.EN && (
          <MagicWords
            delay={0.05}
            fontSize={1}
            fromColor="black"
            fontFamily="Noto Sans SC"
            lineHeight={40 / 30}
            unit="em"
            text="Always Fresh"
            totalDelay={0.5}
          />
        )}
      </div>

      <Image
        alt="application"
        className="mr-auto h-[min(112.09vw,482px)] w-[min(86.74vw,373px)]"
        height={482}
        src={imageUrl}
        width={373}
      />
    </div>
  );
}
