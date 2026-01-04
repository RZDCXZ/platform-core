"use client";
import { t } from "@lingui/macro";
import Image from "next/image";
import MagicWords from "src/components/magic-words";
import MouseMoveImageContainer from "src/components/mouse-move-image-container";
import { useShopDialog } from "src/contexts";
import { LANGUAGES, useLang } from "src/lib/i18n";
import { cn } from "src/lib/utils";

export function ChatDesktop() {
  const lang = useLang();
  const { setIsShow, isShow } = useShopDialog();
  return (
    <div
      className={cn("relative hidden w-full bg-[#9E8058] sm:block", {
        "!bg-[#9a7352]": lang === LANGUAGES.EN,
      })}
    >
      <div
        className={`mx-auto flex h-[min(45.31vw,870px)] w-full max-w-[1920px] flex-col items-start justify-start bg-cover bg-center bg-no-repeat pl-[min(23.80vw,457px)] pt-[min(6.09vw,117px)] ${
          lang === LANGUAGES.EN
            ? "bg-[url('/assets/cocomate/chat-desktop-en.jpeg')] !pl-[min(19.20vw,376px)] !pt-[min(4.09vw,117px)]"
            : "bg-[url('/assets/cocomate/chat-desktop-zh.jpg')]"
        }`}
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

        <div className={cn("text-bold grid gap-1 text-white")}>
          <div
            className={cn(
              "relative z-10 text-[min(7vw,120px)] leading-[1.28]",
              { "-ml-3 text-[min(6.5vw,120px)]": lang === LANGUAGES.EN },
            )}
          >
            <MagicWords
              delay={0.05}
              fontSize={1}
              fromColor={lang === LANGUAGES.EN ? "#2CADE4" : "white"}
              endColor={lang === LANGUAGES.EN ? "#FFE55E" : "white"}
              middleColor={lang === LANGUAGES.EN ? "#D1FBC2" : "white"}
              displayType={lang === LANGUAGES.EN ? "triple" : "none"}
              fontFamily={
                lang === LANGUAGES.ZH ? '"Muyao-Softbrush", "Muyao"' : "Caveat"
              }
              lineHeight={1.28}
              unit="em"
              text={t`开口即聊`}
              marginX="-0.225_0,-0.392_0,-0.333_0,-0.133_0"
              className="flex w-full items-center justify-start font-normal"
            />
          </div>
          <div className="relative z-0 -mt-[min(2.08vw,40px)] text-[min(2.81vw,54px)] leading-[1.22]">
            <MagicWords
              delay={0.05}
              fontSize={1}
              fromColor="white"
              fontFamily={lang === LANGUAGES.ZH ? "Noto Sans SC" : "Poppins"}
              lineHeight={66 / 54}
              unit="em"
              text={t`紧随你的节奏`}
              totalDelay={0.45}
              className="flex w-full items-center justify-start font-bold"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
