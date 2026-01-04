"use client";

import { t } from "@lingui/macro";
import Image from "next/image";
import MagicWords from "src/components/magic-words";
import MouseMoveImageContainer from "src/components/mouse-move-image-container";
import { useShopDialog } from "src/contexts";
import { LANGUAGES, useLang } from "src/lib/i18n";
import { cn } from "src/lib/utils";

export function TopicDesktop() {
  const lang = useLang();
  const { setIsShow, isShow } = useShopDialog();
  return (
    <div className="relative hidden w-full bg-[#D1ECF6] sm:block">
      <div
        className={cn(
          "mx-auto flex h-[min(45.31vw,870px)] w-full max-w-[1920px] flex-col items-start justify-start bg-[url('/assets/cocomate/topic-desktop-bg.jpg')] bg-cover bg-center bg-no-repeat pl-[min(23.80vw,455px)] pt-[min(22.97vw,441px)]",
          {
            "!pl-[min(22.3vw,441px)] !pt-[min(23.4vw,453px)]":
              lang === LANGUAGES.EN,
          },
        )}
      >
        <div className="absolute left-0 top-0 size-full">
          <MouseMoveImageContainer
            onClick={() => {
              setIsShow(true);
            }}
          >
            <Image
              alt="View More"
              className={cn("z-30 cursor-pointer", { hidden: isShow })}
              height={120}
              src={
                lang === LANGUAGES.EN
                  ? "/assets/view-more-en.svg"
                  : "/assets/view-more-zh.svg"
              }
              width={120}
            />
          </MouseMoveImageContainer>
        </div>
        <div className={cn("text-bold text-white")}>
          <div
            className={cn("text-[min(6.5vw,120px)] leading-[1.28]", {
              "-ml-3": lang === LANGUAGES.EN,
            })}
          >
            <MagicWords
              delay={0.05}
              fontSize={1}
              fromColor={lang === LANGUAGES.EN ? "#2CADE4" : "white"}
              endColor={lang === LANGUAGES.EN ? "#FFE55E" : "white"}
              middleColor={lang === LANGUAGES.EN ? "#D1FBC2" : "white"}
              displayType={lang === LANGUAGES.EN ? "triple" : "none"}
              fontFamily={
                lang === LANGUAGES.EN ? "Caveat" : '"Muyao-Softbrush", "Muyao"'
              }
              lineHeight={1.28}
              unit="em"
              text={t`主题世界`}
              marginX="-0.275_0,-0.283_0,-0.283_0,-0.275_0"
              className="flex w-full items-center justify-start font-normal"
            />
          </div>
          <div
            className={cn(
              "-mt-[min(2.86vw,55px)] text-[min(6.25vw,120px)] leading-[1.28]",
              {
                "-mt-4 mb-5 text-[min(2.81vw,54px)] leading-[1.5]":
                  lang === LANGUAGES.EN,
              },
            )}
          >
            <MagicWords
              delay={0.05}
              fontSize={1}
              fromColor="white"
              fontFamily={
                lang === LANGUAGES.EN ? "Poppins" : '"Muyao-Softbrush", "Muyao"'
              }
              lineHeight={lang === LANGUAGES.EN ? 0.7 : 1.22}
              unit="em"
              text={t`一触即发`}
              totalDelay={0.45}
              marginX="0.4_0,-0.283_0,-0.283_0,-0.275_0"
              className={cn(
                "flex w-full items-center justify-center font-normal",
                { "mb-11 justify-start font-bold": lang === LANGUAGES.EN },
              )}
            />
          </div>
          <div
            className={cn(
              "font-noto -mt-[min(1.25vw,24px)] justify-start text-[min(1.25vw,24px)] font-light leading-[1.75] text-white [text-shadow:_6px_6px_4px_rgb(0_0_0_/_0.25)]",
              { "ml-[6px]": lang === LANGUAGES.EN },
            )}
          >
            {t`不知道聊什么？主题卡给你思路`}
            <br />
            {t`拓宽想象力的边界，和你永远有得聊`}
          </div>
        </div>
      </div>
    </div>
  );
}
