"use client";

import Image from "next/image";
import MagicWords from "src/components/magic-words";
import { VideoDialog } from "src/components/video-dialog";
import { SHOP_URL } from "src/config";
import { useWindowSizeContext } from "src/contexts";

import { LANGUAGES, useLang } from "src/lib/i18n";
import { WatchVideo } from "./watch-video";

interface ComponentProps {
  videoUrl?: string;
}

export function ProductHeroDesktop({ videoUrl }: ComponentProps) {
  const lang = useLang();
  const { scale } = useWindowSizeContext();
  return (
    <>
      <div className="customMobile:hidden flex h-screen w-full items-center justify-center">
        <div className="animate__animated animate__fadeIn relative size-full bg-[url('/assets/home-product-hero-banner-bg.png')] bg-cover bg-center bg-no-repeat">
          <div
            className="flex flex-col items-center justify-start"
            style={{ transform: `scale(${scale})`, transformOrigin: "center" }}
          >
            <Image
              alt="home-product-hero-banner-text"
              className="animate__animated animate__fadeInDown mt-40 inline-block max-w-[90vw]"
              height={45}
              src="/assets/home-product-hero-banner-text.svg"
              width={281}
            />
            {lang === LANGUAGES.EN ? (
              <MagicWords
                fontFamily="Caveat"
                fontSize={135}
                fromColor="black"
                lineHeight={150}
                text="Hugging Every Fun Thought."
              />
            ) : (
              <MagicWords
                className="mt-2 flex w-full items-center justify-center"
                fontFamily="Muyao"
                fontSize={135}
                fromColor="black"
                lineHeight={150}
                marginX="-8"
                text="回应每一个奇思妙想"
              />
            )}
          </div>
          <div
            className="animate__animated animate__fadeInDown absolute bottom-[12%] flex w-full items-center justify-center space-x-4"
            style={{ transform: `scale(${scale})`, transformOrigin: "center" }}
          >
            <div className="text-center">
              <VideoDialog url={videoUrl || ""}>
                <WatchVideo
                  className="h-[80px] w-[264px] text-[22px] leading-8"
                />
              </VideoDialog>
            </div>
            <div
              className="flex h-[80px] w-[264px] cursor-pointer items-center justify-center rounded-full bg-black"
              onClick={() => {
                window.open(SHOP_URL, "_blank");
              }}
            >
              {lang === LANGUAGES.EN ? (
                <Image
                  alt="shop-now"
                  height={42}
                  src="/assets/art-fonts-svg/shop-now-desktop-en.svg"
                  width={120}
                />
              ) : (
                <Image
                  alt="shop-now"
                  height={48}
                  src="/assets/art-fonts-svg/shop-now-zh.svg"
                  width={120}
                />
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
