"use client";

import { t } from "@lingui/macro";
import Image from "next/image";
import MagicWords from "src/components/magic-words";
import { LANGUAGES, useLang } from "src/lib/i18n";

export function ApplicationDesktop() {
  const lang = useLang();
  const imageUrl =
    lang === LANGUAGES.EN
      ? "/assets/cocomate/application-desktop-en.png"
      : "/assets/cocomate/application-desktop-zh.png";

  return (
    <div className="hidden w-full bg-gradient-to-b from-[#eff9ff] to-[#fffbe0] sm:block">
      <div className="mx-auto flex w-full max-w-[1920px] flex-col items-center justify-center pb-0 pt-[min(6.25vw,120px)]">
        <div className="text-bold text-black">
          <div className="text-[min(2.81vw,54px)] leading-[min(3.44vw,66px)]">
            <MagicWords
              delay={0.05}
              fontSize={1}
              fromColor="black"
              fontFamily="Noto Sans SC"
              lineHeight={66 / 54}
              unit="em"
              text={t`Haivivi APP 常伴常新`}
            />
          </div>
        </div>

        <Image
          alt="application"
          className="h-[min(31.04vw,596px)] w-[min(52.5vw,1008px)]"
          height={596}
          src={imageUrl}
          width={1008}
        />
      </div>
    </div>
  );
}
