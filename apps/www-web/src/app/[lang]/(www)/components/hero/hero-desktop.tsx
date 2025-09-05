"use client";

import { PlayIcon } from "@heroicons/react/24/solid";
import { t } from "@lingui/macro";
import Image from "next/image";
import { useEffect, useState } from "react";
import MagicWords from "src/components/magic-words";
import { VideoDialog } from "src/components/video-dialog";
import { MOBILE_MAX_WIDTH, settings } from "src/config";
import { useWindowSizeContext } from "src/contexts";
import { Slide, SlideItem } from "./slide";

interface HeroDesktopProps {
  lang?: string;
  videoUrl?: string;
}

export function HeroDesktop({ lang, videoUrl }: HeroDesktopProps) {
  const [scale, setScale] = useState(1);
  const domain = settings.static.endpoint;
  const [loadVideo, setLoadVideo] = useState(false);
  const { width } = useWindowSizeContext();

  useEffect(() => {
    if (!width) return;
    if (width < 1920) {
      setScale(width / 1920);
    } else {
      setScale(1);
    }
  }, [width]);

  useEffect(() => {
    if (width && width > MOBILE_MAX_WIDTH) {
      setLoadVideo(true);
    }
  }, [width]);

  const slideItems: SlideItem[] = [
    {
      id: 1,
      background: "/assets/hero-banner-bg.svg",
      titleEn: ["Unlocking", "the future of PLAY"],
      titleZh: ["点亮每一颗", "闪耀梦想的心"],
      ctaText: t`立即购买`,
      videoSrc: `${domain}/public/assets/videos/bubblepal_tvc_2405_s4.webm`,
      href: lang === "zh" ? "/zh/product/bubblepal" : "/en/product/bubblepal",
      dialogVideoUrl: videoUrl || (
        lang === "zh"
          ? `${domain}/public/assets/videos/bubblepal_tvc_2405_zh.webm`
          : `${domain}/public/assets/videos/bubblepal_tvc_2405_en.webm`
      )
    },
    {
      id: 2,
      background: "/assets/hero-banner2-bg.png",
      titleEn: ["端到端 AI 玩具", "奇思妙想不设限"],
      titleZh: ["端到端 AI 玩具", "奇思妙想不设限"],
      ctaText: t`立即购买`,
      videoSrc: "https://s3.z-aliyun-stage.36node.com/haivivi-dev/portal/resources/1756972985652_13c431ad.webm",
      href: lang === "zh" ? "/zh/product/cocomate" : "/en/product/cocomate",
      dialogVideoUrl: (lang === "zh"
        ? "https://s3.z-aliyun-stage.36node.com/haivivi-dev/portal/resources/1756973012273_09840576.mp4"
        : "https://s3.z-aliyun-stage.36node.com/haivivi-dev/portal/resources/1756973012273_09840576.mp4")
    },
  ];

  const renderSlide = (item: SlideItem) => (
    <div
      className="sm:block animate__animated animate__fadeInUp relative hidden h-screen w-full overflow-hidden bg-cover bg-center bg-no-repeat"
      style={{ animationDelay: "500ms", backgroundImage: `url(${item.background})` }}
    >
      {loadVideo ? (
        <video
          autoPlay
          className="absolute inset-0 size-full object-cover"
          loop
          muted
          src={item.videoSrc}
        />
      ) : null}

      <div className="absolute inset-0 z-20 flex items-center justify-start">
        <div className="w-[12%] shrink-0" />
        <div className="flex size-full flex-col items-start justify-end">
          <div
            style={{
              transform: `scale(${scale})`,
              transformOrigin: "bottom left",
            }}
          >

            {lang === "en" ? (
              <div className="desktop:text-[70px] desktop:leading-[70px] text-start text-[36px] font-bold italic leading-[36px] text-white">
                <MagicWords
                  className="flex justify-start"
                  delay={0.05}
                  fontSize={96}
                  fromColor="white"
                  lineHeight={114}
                  showOnce
                  text={item.titleEn?.[0] || ""}
                />
                <div className="flex items-center justify-start gap-8">
                  <MagicWords
                    className="flex justify-start"
                    delay={0.05}
                    fontSize={96}
                    fromColor="white"
                    lineHeight={114}
                    showOnce
                    text={item.titleEn?.[1] || ""}
                    totalDelay={0.5}
                  />
                  <VideoDialog url={item.dialogVideoUrl || ""}>
                    <div
                      className="animate__animated animate__fadeInUp ml-10 flex h-[84px] w-[120px] items-center justify-center rounded-[50px] border-[3px] border-white opacity-0 hover:bg-white hover:text-[#2CADE4]"
                      style={{ animationDelay: "1.95s" }}
                    >
                      <PlayIcon height={45} width={45} />
                    </div>
                  </VideoDialog>
                </div>
              </div>
            ) : (
              <div className="text-start text-[64px] font-bold leading-[64px] text-white">
                <MagicWords
                  className="flex justify-start"
                  delay={0.05}
                  fontSize={96}
                  fromColor="white"
                  lineHeight={114}
                  showOnce
                  text={item.titleZh?.[0] || ""}
                />
                <div className="flex items-center justify-start gap-[10px]">
                  <MagicWords
                    className="flex justify-start"
                    delay={0.05}
                    fontSize={96}
                    fromColor="white"
                    lineHeight={114}
                    showOnce
                    text={item.titleZh?.[1] || ""}
                    totalDelay={0.3}
                  />
                  <VideoDialog url={item.dialogVideoUrl || ""}>
                    <div
                      className="animate__animated animate__fadeInUp ml-10 flex h-[84px] w-[120px] items-center justify-center rounded-[50px] border-[3px] border-white opacity-0 hover:bg-white hover:text-[#2CADE4]"
                      style={{ animationDelay: "1.15s" }}
                    >
                      <PlayIcon height={45} width={45} />
                    </div>
                  </VideoDialog>
                </div>
              </div>
            )}

            <a
              className="mt-[20px] block"
              href={item.href}
            >
              <div
                className={`${lang === "zh" ? "w-[233px]" : "w-[250px]"} flex h-[96px] items-center justify-center rounded-full bg-[#2CADE4] hover:bg-[#1395CC]`}
              >
                <div className="w-4" />
                <p className="text-[32px] font-bold leading-[48px] text-white">{item.ctaText}</p>
                <Image
                  alt="button"
                  height={48}
                  src="/assets/small-arrow-right-white.svg"
                  width={48}
                />
              </div>
            </a>
          </div>

          <div className="h-[7.5%]" />
        </div>
      </div>
    </div >
  );

  return (
    <Slide
      items={slideItems}
      autoplay
      autoplayDelay={30000}
      showArrows
      renderItem={renderSlide}
    />
  );
}

