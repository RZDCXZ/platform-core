"use client";

import { PlayIcon } from "@heroicons/react/24/solid";
import { t } from "@lingui/macro";
import Image from "next/image";
import MagicWords from "src/components/magic-words";
import { VideoDialog } from "src/components/video-dialog";
import { settings, SHOP_URL } from "src/config";
import { LANGUAGES, useLang } from "src/lib/i18n";

interface HomeHeroMobileProps {
  videoUrl?: string;
}

export function HomeHeroMobile({ videoUrl }: HomeHeroMobileProps) {
  const domain = settings.static.endpoint;
  const lang = useLang();
  return (
    <div
      className="custom-em customMobile:block animate__animated animate__fadeInUp relative hidden h-screen w-full overflow-hidden bg-[url('/assets/hero-banner-bg-mobile.png')] bg-cover bg-center bg-no-repeat"
      style={{ animationDelay: "500ms" }}
    >
      <div className="absolute inset-0 z-20 flex items-center justify-start">
        <div className="flex size-full flex-col justify-end">
          {lang === LANGUAGES.EN ? (
            <VideoDialog
              url={
                videoUrl ||
                `${domain}/public/assets/videos/bubblepal_tvc_2405_en.webm`
              }
            >
              <div className="desktop:text-[70px] desktop:leading-[70px] text-center text-[36px] font-bold italic leading-[36px] text-white">
                <MagicWords
                  className="flex justify-center"
                  delay={0.05}
                  fontSize={56}
                  fromColor="white"
                  lineHeight={64}
                  showOnce
                  text="Unlocking"
                />
                <MagicWords
                  className="flex justify-center"
                  delay={0.05}
                  fontSize={56}
                  fromColor="white"
                  lineHeight={64}
                  showOnce
                  text="the future of"
                  totalDelay={0.5}
                />
                <div className="flex items-center justify-center gap-8">
                  <MagicWords
                    className="flex justify-center"
                    delay={0.05}
                    fontSize={56}
                    fromColor="white"
                    lineHeight={64}
                    showOnce
                    text="PLAY"
                    totalDelay={1.2}
                  />
                  <div
                    className="animate__animated animate__fadeInUp flex h-[45px] w-[64px] items-center justify-center rounded-[50px] border-[3px] border-white opacity-0 hover:bg-white hover:text-[#2CADE4]"
                    style={{ animationDelay: "1.95s" }}
                  >
                    <PlayIcon height={24} width={24} />
                  </div>
                </div>
              </div>
            </VideoDialog>
          ) : (
            <div className="text-[1em] font-bold text-white">
              <MagicWords
                className="flex justify-center"
                delay={0.05}
                fontSize={54}
                fromColor="white"
                lineHeight={64}
                showOnce
                text="点亮每一颗"
              />
              <MagicWords
                className="flex justify-center"
                delay={0.05}
                fontSize={54}
                fromColor="white"
                lineHeight={64}
                showOnce
                text="闪耀梦想的心"
                totalDelay={0.3}
              />
            </div>
          )}
          {lang === LANGUAGES.ZH && <div className="h-8 shrink-0" />}
          <div className="flex h-16 w-full items-center justify-center space-x-2">
            <a
              className="flex justify-center"
              href={SHOP_URL}
              rel="noopener"
              target="_blank"
            >
              <div
                className={` ${lang === "zh" ? "w-[144px]" : "mt-4 w-[9em]"} flex h-16 items-center justify-center rounded-full bg-[#2CADE4] hover:bg-[#1395CC]`}
              >
                <div className="w-4" />
                <p className="text-[1em] font-bold leading-[2em] text-white">{t`立即购买`}</p>
                <div className="relative size-[1.8em]">
                  <Image
                    alt="button"
                    fill
                    src="/assets/small-arrow-right-white.svg"
                  />
                </div>
              </div>
            </a>
            {lang === "zh" ? (
              <VideoDialog
                url={
                  videoUrl ||
                  `${domain}/public/assets/videos/bubblepal_tvc_2405_zh.webm`
                }
              >
                <div className="flex h-16 w-[144px] items-center justify-center space-x-1 rounded-full border-2 border-white text-[20px] font-bold">
                  <p>观看视频</p>
                  <Image
                    alt="icon"
                    height={16}
                    src="/assets/play-icon.svg"
                    width={14}
                  />
                </div>
              </VideoDialog>
            ) : null}
          </div>

          <div className="h-[7.5%]" />
        </div>
      </div>
    </div>
  );
}
