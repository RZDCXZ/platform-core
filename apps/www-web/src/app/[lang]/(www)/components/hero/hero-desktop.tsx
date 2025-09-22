"use client";

import { PlayIcon } from "@heroicons/react/24/solid";
import { t } from "@lingui/macro";
import Image from "next/image";
import { useEffect, useState } from "react";
import MagicWords from "src/components/magic-words";
import { VideoDialog } from "src/components/video-dialog";
import { MOBILE_MAX_WIDTH, settings } from "src/config";
import { useWindowSizeContext } from "src/contexts";
import { HomeHero } from "src/features/home";
import { LANGUAGES, useLang } from "src/lib/i18n";
import { Slide, SlideItem } from "./slide";

interface HeroDesktopProps {
  hero?: HomeHero[];
}

export function HeroDesktop({ hero }: HeroDesktopProps) {
  const lang = useLang();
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
      background: "/assets/hero-banner2-bg.png",
      titleEn: ["Play must go on!"],
      titleZh: ["奇思妙想不设限"],
      logo: "/assets/cocomate.png",
      ctaText: t`立即购买`,
      videoSrc:
        hero?.[0]?.bgVideoWebUrl ||
        "https://s3.z-aliyun-stage.36node.com/haivivi-dev/v26/portal/resources/1757552506479_96c10314.mp4",
      href:
        lang === LANGUAGES.ZH ? "/zh/product/cocomate" : "/en/product/cocomate",
      dialogVideoUrl:
        hero?.[0]?.videoUrl ||
        (lang === LANGUAGES.ZH
          ? "https://s3.z-aliyun-stage.36node.com/haivivi-dev/portal/resources/1756973012273_09840576.mp4"
          : "https://s3.z-aliyun-stage.36node.com/haivivi-dev/portal/resources/1756973012273_09840576.mp4"),
    },
    {
      id: 2,
      background: "/assets/hero-banner-bg.svg",
      titleEn: ["Hugging every fun thoughts!"],
      titleZh: ["回应每一个奇思妙想"],
      logo: "/assets/bubblepal.png",
      ctaText: t`立即购买`,
      videoSrc:
        hero?.[1]?.bgVideoWebUrl ||
        `${domain}/public/assets/videos/bubblepal_tvc_2405_s4.webm`,
      href:
        lang === LANGUAGES.ZH
          ? "/zh/product/bubblepal"
          : "/en/product/bubblepal",
      dialogVideoUrl:
        hero?.[1]?.videoUrl ||
        (lang === LANGUAGES.ZH
          ? `${domain}/public/assets/videos/bubblepal_tvc_2405_zh.webm`
          : `${domain}/public/assets/videos/bubblepal_tvc_2405_en.webm`),
    },
  ];
  const renderSlide = (item: SlideItem) => (
    <div
      className="animate__animated animate__fadeInUp relative hidden h-screen w-full overflow-hidden bg-cover bg-center bg-no-repeat sm:block"
      style={{
        animationDelay: "500ms",
        backgroundImage: `url(${item.background})`,
      }}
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
            {lang === LANGUAGES.EN ? (
              <div className="desktop:text-[70px] desktop:leading-[70px] space-y-4 text-start text-[36px] font-bold leading-[36px] text-white">
                <Image
                  alt="button"
                  width={400}
                  height={64}
                  className="ml-2"
                  src={item.logo || ""}
                />
                <div className="flex items-center justify-start gap-8">
                  <MagicWords
                    className="flex justify-start"
                    delay={0.05}
                    fontSize={70}
                    fromColor="white"
                    lineHeight={114}
                    showOnce
                    text={item.titleEn?.[0] || ""}
                    totalDelay={0.5}
                  />
                  <VideoDialog url={item.dialogVideoUrl || ""}>
                    <div
                      className="animate__animated animate__fadeInUp ml-1 flex h-[84px] w-[120px] items-center justify-center rounded-[50px] border-[3px] border-white opacity-0 hover:bg-white hover:text-[#2CADE4]"
                      style={{ animationDelay: "1.95s" }}
                    >
                      <PlayIcon height={45} width={45} />
                    </div>
                  </VideoDialog>
                </div>
              </div>
            ) : (
              <div className="space-y-4 text-start text-[64px] font-bold leading-[64px] text-white">
                <Image
                  alt="button"
                  width={400}
                  height={64}
                  className="ml-2"
                  src={item.logo || ""}
                />
                <div className="flex items-center justify-start gap-[10px]">
                  <MagicWords
                    className="flex justify-start"
                    delay={0.05}
                    fontSize={96}
                    fromColor="white"
                    lineHeight={114}
                    showOnce
                    text={item.titleZh?.[0] || ""}
                    totalDelay={0.3}
                  />
                  <VideoDialog url={item.dialogVideoUrl || ""}>
                    <div
                      className="animate__animated animate__fadeInUp ml-1 flex h-[84px] w-[120px] items-center justify-center rounded-[50px] border-[3px] border-white opacity-0 hover:bg-white hover:text-[#2CADE4]"
                      style={{ animationDelay: "1.15s" }}
                    >
                      <PlayIcon height={45} width={45} />
                    </div>
                  </VideoDialog>
                </div>
              </div>
            )}

            <a className="mt-[20px] block" href={item.href}>
              <div
                className={`${lang === LANGUAGES.ZH ? "w-[233px]" : "w-[250px]"} flex h-[96px] items-center justify-center rounded-full bg-[#2CADE4] hover:bg-[#1395CC]`}
              >
                <div className="w-4" />
                <p className="text-[32px] font-bold leading-[48px] text-white">
                  {item.ctaText}
                </p>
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
    </div>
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
