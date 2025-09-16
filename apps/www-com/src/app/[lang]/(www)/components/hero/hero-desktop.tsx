"use client";

import { PlayIcon } from "@heroicons/react/24/solid";
import { t } from "@lingui/macro";
import Image from "next/image";
import { useEffect, useState } from "react";
import MagicWords from "src/components/magic-words";
import { VideoDialog } from "src/components/video-dialog";
import { MOBILE_MAX_WIDTH, settings, SHOP_URL } from "src/config";
import { useWindowSizeContext } from "src/contexts";
import { LANGUAGES, useLang } from "src/lib/i18n";

interface HomeHeroDesktopProps {
  videoUrl?: string;
}

export function HomeHeroDesktop({ videoUrl }: HomeHeroDesktopProps) {
  const [scale, setScale] = useState(1);
  const domain = settings.static.endpoint;
  const [loadVideo, setLoadVideo] = useState(false);
  const { width } = useWindowSizeContext();
  const lang = useLang();
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 1920) {
        setScale(window.innerWidth / 1920);
      } else {
        setScale(1);
      }
    };
    window.addEventListener("resize", handleResize);
    handleResize();
    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  useEffect(() => {
    if (width && width > MOBILE_MAX_WIDTH) {
      setLoadVideo(true);
    }
  }, [width]);

  if (!videoUrl) {
    videoUrl =
      lang === LANGUAGES.ZH
        ? `${domain}/public/assets/videos/bubblepal_tvc_2405_zh.webm`
        : `${domain}/public/assets/videos/bubblepal_tvc_2405_en.webm`;
  }
  return (
    <div
      className="customDesktop:block animate__animated animate__fadeInUp relative hidden h-screen w-full overflow-hidden bg-[url('/assets/hero-banner-bg.svg')] bg-cover bg-center bg-no-repeat"
      style={{ animationDelay: "500ms" }}
    >
      {loadVideo ? (
        <video
          autoPlay
          className="absolute inset-0 size-full object-cover"
          loop
          muted
          src={`${domain}/public/assets/videos/bubblepal_tvc_2405_s4.webm`}
        />
      ) : null}

      <div className="absolute inset-0 z-20 flex items-center justify-start">
        <div className="w-[8.4375%] shrink-0" />
        <div className="flex size-full flex-col items-start justify-end">
          <div
            style={{
              transform: `scale(${scale})`,
              transformOrigin: "bottom left",
            }}
          >
            <VideoDialog url={videoUrl || ""}>
              {lang === LANGUAGES.EN ? (
                <div className="desktop:text-[70px] desktop:leading-[70px] text-start text-[36px] font-bold italic leading-[36px] text-white">
                  <MagicWords
                    className="flex justify-start"
                    delay={0.05}
                    fontSize={106}
                    fromColor="white"
                    lineHeight={106}
                    showOnce
                    text="Unlocking"
                  />
                  <div className="flex items-center justify-start gap-8">
                    <MagicWords
                      className="flex justify-start"
                      delay={0.05}
                      fontSize={106}
                      fromColor="white"
                      lineHeight={106}
                      showOnce
                      text="the future of PLAY"
                      totalDelay={0.5}
                    />
                    <div
                      className="animate__animated animate__fadeInUp ml-10 flex h-[84px] w-[120px] items-center justify-center rounded-[50px] border-[3px] border-white opacity-0 hover:bg-white hover:text-[#2CADE4]"
                      style={{ animationDelay: "1.95s" }}
                    >
                      <PlayIcon height={45} width={45} />
                    </div>
                  </div>
                </div>
              ) : (
                <div className="text-start text-[64px] font-bold leading-[76px] text-white">
                  <MagicWords
                    className="flex justify-start"
                    delay={0.05}
                    fontSize={106}
                    fromColor="white"
                    lineHeight={106}
                    showOnce
                    text="点亮每一颗"
                  />
                  <div className="flex items-center justify-start gap-[10px]">
                    <MagicWords
                      className="flex justify-start"
                      delay={0.05}
                      fontSize={106}
                      fromColor="white"
                      lineHeight={106}
                      showOnce
                      text="闪耀梦想的心"
                      totalDelay={0.3}
                    />

                    <div
                      className="animate__animated animate__fadeInUp ml-10 flex h-[84px] w-[120px] items-center justify-center rounded-[50px] border-[3px] border-white opacity-0 hover:bg-white hover:text-[#2CADE4]"
                      style={{ animationDelay: "1.15s" }}
                    >
                      <PlayIcon height={45} width={45} />
                    </div>
                  </div>
                </div>
              )}
            </VideoDialog>
            <a
              className="mt-[24px] block"
              href={SHOP_URL}
              rel="noopener"
              target="_blank"
            >
              <div
                className={`${lang === LANGUAGES.ZH ? "w-[158px]" : "w-[180px]"} flex h-[60px] items-center justify-center rounded-full bg-[#2CADE4] hover:bg-[#1395CC]`}
              >
                <div className="w-4" />
                <p className="text-[20px] font-bold leading-[22px] text-white">{t`立即购买`}</p>
                <Image
                  alt="button"
                  height={36}
                  src="/assets/small-arrow-right-white.svg"
                  width={36}
                />
              </div>
            </a>
          </div>

          <div className="h-[7.5%]" />
        </div>
      </div>
    </div>
  );
}
