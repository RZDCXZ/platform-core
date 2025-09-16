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

interface HomeHeroProps {
  videoUrl?: string;
}

export function HomeHero({ videoUrl }: HomeHeroProps) {
  const lang = useLang();
  const [scale, setScale] = useState(1);
  const domain = settings.static.endpoint;
  const [loadVideo, setLoadVideo] = useState(false);
  const { width } = useWindowSizeContext();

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

export function HomeHeroWithMobile({ videoUrl }: HomeHeroProps) {
  const lang = useLang();
  const domain = settings.static.endpoint;

  return (
    <div
      className="custom-em customMobile:block animate__animated animate__fadeInUp relative hidden h-screen w-full overflow-hidden bg-[url('/assets/hero-banner-bg-mobile.png')] bg-cover bg-center bg-no-repeat"
      style={{ animationDelay: "500ms" }}
    >
      {/* <video
        src={`${domain}/public/assets/videos/bubblepal_tvc_2405_s5.webm`}
        autoPlay
        muted
        loop
        playsInline
        className="absolute inset-0 object-cover w-full h-full"
      /> */}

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
                className={` ${lang === LANGUAGES.ZH ? "w-[144px]" : "mt-4 w-[9em]"} flex h-16 items-center justify-center rounded-full bg-[#2CADE4] hover:bg-[#1395CC]`}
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
            {lang === LANGUAGES.ZH ? (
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
