"use client";

import { t } from "@lingui/macro";
import Image from "next/image";
import MagicWords from "src/components/magic-words";
import { LANGUAGES, useLang } from "src/lib/i18n";

export function SafetyDesktop() {
  const lang = useLang();
  const imageUrl =
    lang === LANGUAGES.EN
      ? "/assets/cocomate/safety-desktop-en.png"
      : "/assets/cocomate/safety-desktop-zh.png";

  return (
    <div className="mx-auto hidden w-full max-w-[1920px] flex-col items-center justify-center py-[min(6.25vw,120px)] sm:flex">
      <div className="text-bold mb-[min(1.25vw,24px)] text-black">
        <div className="text-[min(2.81vw,54px)] leading-[min(3.44vw,66px)]">
          <MagicWords
            delay={0.05}
            fontSize={1}
            fromColor="black"
            fontFamily="Noto Sans SC"
            lineHeight={66 / 54}
            unit="em"
            text={t`更柔软，才能与你更亲近`}
          />
        </div>
      </div>

      <div className="mb-[min(2.08vw,40px)] text-center text-[min(1.25vw,24px)] font-light leading-[1.75] text-black">
        {t`可水洗，不怕脏，尽情开玩`}
      </div>

      <Image
        alt="safety"
        className="h-[min(31.25vw,600px)] w-[min(54.69vw,1050px)]"
        height={600}
        src={imageUrl}
        width={1050}
      />
    </div>
  );
}
