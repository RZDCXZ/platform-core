"use client";

// import { PlayIcon } from '@heroicons/react/20/solid';
import { useEffect, useState } from "react";

import { PlayIcon } from "@heroicons/react/24/solid";
import { t } from "@lingui/macro";
import Image from "next/image";

import MagicWords from "src/components/magic-words";
import { VideoDialog } from "src/components/video-dialog";
import { MOBILE_MAX_WIDTH, settings } from "src/config";
import { useWindowSizeContext } from "src/contexts";

interface HomeHeroProps {
  lang?: string;
  videoUrl?: string;
}

export function HomeHero({ lang, videoUrl }: HomeHeroProps) {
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
    // eslint-disable-next-line no-param-reassign -- 历史遗留问题，暂不处理
    videoUrl =
      lang === "zh"
        ? `${domain}/public/assets/videos/bubblepal_tvc_2405_zh.webm`
        : `${domain}/public/assets/videos/bubblepal_tvc_2405_en.webm`;
  }

  return (
    <div
      className="hidden customDesktop:block h-[100vh] w-full relative bg-[url('/assets/hero-banner-bg.svg')] bg-no-repeat bg-center bg-cover overflow-x-hidden animate__animated animate__fadeInUp overflow-hidden"
      style={{ animationDelay: "500ms" }}
    >
      {loadVideo ? (
        <video
          autoPlay
          className="absolute inset-0 object-cover w-full h-full"
          loop
          muted
          src={`${domain}/public/assets/videos/bubblepal_tvc_2405_s4.webm`}
        />
      ) : null}

      <div className="flex justify-start items-center absolute z-20 inset-0">
        <div className="w-[8.4375%] flex-shrink-0" />
        <div className="w-full flex flex-col justify-end items-start h-full">
          <div
            style={{
              transform: `scale(${scale})`,
              transformOrigin: "bottom left",
            }}
          >
            <VideoDialog url={videoUrl || ""}>
              {lang === "en" ? (
                <div className="text-[36px] leading-[36px] desktop:text-[70px] text-white font-bold text-start desktop:leading-[70px] italic">
                  <MagicWords
                    className="flex justify-start"
                    delay={0.05}
                    fontSize={106}
                    fromColor="white"
                    lineHeight={106}
                    showOnce
                    text="Unlocking"
                  />
                  <div className="flex justify-start items-center  gap-8">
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
                      className="w-[120px] h-[84px] rounded-[50px] ml-10 border-[3px] border-white flex justify-center items-center hover:bg-white hover:text-[#2CADE4] opacity-0 animate__animated animate__fadeInUp"
                      style={{ animationDelay: "1.95s" }}
                    >
                      <PlayIcon height={45} width={45} />
                    </div>
                  </div>
                </div>
              ) : (
                <div className="text-[64px] leading-[76px] text-white font-bold text-start">
                  <MagicWords
                    className="flex justify-start"
                    delay={0.05}
                    fontSize={106}
                    fromColor="white"
                    lineHeight={106}
                    showOnce
                    text="点亮每一颗"
                  />
                  <div className="flex justify-start items-center gap-[10px]">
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
                      className="w-[120px] h-[84px] rounded-[50px] ml-10 border-[3px] border-white flex justify-center items-center hover:bg-white hover:text-[#2CADE4] opacity-0 animate__animated animate__fadeInUp"
                      style={{ animationDelay: "1.15s" }}
                    >
                      <PlayIcon height={45} width={45} />
                    </div>
                  </div>
                </div>
              )}
            </VideoDialog>
            <a
              className="block mt-[24px]"
              href={lang === "zh" ? "/zh/product" : "/en/product"}
            >
              <div
                className={`${lang === "zh" ? "w-[158px]" : "w-[180px]"} h-[60px] rounded-full bg-[#2CADE4] hover:bg-[#1395CC] flex justify-center items-center`}
              >
                <div className="w-4" />
                <p className=" font-bold text-[20px] leading-[22px] text-white">{t`了解更多`}</p>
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

export function HomeHeroWithMobile({ lang, videoUrl }: HomeHeroProps) {
  const domain = settings.static.endpoint;

  return (
    <div
      className="custom-em hidden customMobile:block h-[100vh] w-full relative bg-[url('/assets/hero-banner-bg-mobile.png')] bg-no-repeat bg-center bg-cover overflow-x-hidden animate__animated animate__fadeInUp overflow-hidden"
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

      <div className="flex justify-start items-center absolute z-20 inset-0">
        <div className="w-full flex flex-col justify-end h-full">
          {lang === "en" ? (
            <VideoDialog
              url={
                videoUrl ||
                `${domain}/public/assets/videos/bubblepal_tvc_2405_en.webm`
              }
            >
              <div className="text-[36px] leading-[36px] desktop:text-[70px] text-white font-bold text-center desktop:leading-[70px] italic">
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
                <div className="flex justify-center items-center  gap-8">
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
                    className="w-[64px] h-[45px] rounded-[50px] border-[3px] border-white flex justify-center items-center hover:bg-white hover:text-[#2CADE4] opacity-0 animate__animated animate__fadeInUp"
                    style={{ animationDelay: "1.95s" }}
                  >
                    <PlayIcon height={24} width={24} />
                  </div>
                </div>
              </div>
            </VideoDialog>
          ) : (
            <div className="text-[1em] text-white font-bold">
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
          {lang === "zh" && <div className="h-8 flex-shrink-0" />}
          <div className="w-full h-16 flex justify-center items-center space-x-2">
            <a
              className=" flex justify-center"
              href={lang === "zh" ? "/zh/product" : "/en/product"}
            >
              <div
                className={` ${lang === "zh" ? "w-[144px]" : "w-[9em] mt-4"} h-16 rounded-full bg-[#2CADE4] hover:bg-[#1395CC] flex justify-center items-center`}
              >
                <div className="w-4" />
                <p className=" font-bold text-[1em] leading-[2em] text-white">{t`了解更多`}</p>
                <div className="w-[1.8em] h-[1.8em] relative">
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
                <div className="w-[144px] h-16 flex justify-center items-center border-white border-2 rounded-full text-[20px] font-bold space-x-1">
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
