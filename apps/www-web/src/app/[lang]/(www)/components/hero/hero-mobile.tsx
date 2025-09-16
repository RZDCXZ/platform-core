"use client";

import { PlayIcon } from "@heroicons/react/24/solid";
import { t } from "@lingui/macro";
import Image from "next/image";
import MagicWords from "src/components/magic-words";
import { VideoDialog } from "src/components/video-dialog";
import { settings } from "src/config";
import { HomeHero } from "src/features/home";
import { LANGUAGES, useLang } from "src/lib/i18n";
import { Slide, SlideItem } from "./slide";

interface HeroMobileProps {
  hero?: HomeHero[];
}

export function HeroMobile({ hero }: HeroMobileProps) {
  const lang = useLang();
  const domain = settings.static.endpoint;

  const mobileItems: SlideItem[] = [
    {
      id: 1,
      background:
        hero?.[0]?.bgImgMobileUrl || "/assets/hero-banner2-bg-mobile.png",
      logo: "/assets/cocomate.png",
      mobileTitleLinesEn: ["端到端 AI 玩具", "奇思妙想", "不设限"],
      mobileTitleLinesZh: ["端到端 AI 玩具", "奇思妙想不设限"],
      ctaText: t`立即购买`,
      href:
        lang === LANGUAGES.ZH ? "/zh/product/cocomate" : "/en/product/cocomate",
      dialogVideoUrl:
        hero?.[0]?.videoUrl ||
        (lang === LANGUAGES.ZH
          ? "https://s3.z-aliyun-stage.36node.com/haivivi-dev/portal/resources/1756973012273_09840576.mp4"
          : "https://s3.z-aliyun-stage.36node.com/haivivi-dev/portal/resources/1756973012273_09840576.mp4"),
      isShowImg: true,
    },
    {
      id: 2,
      background:
        hero?.[1]?.bgImgMobileUrl || "/assets/hero-banner-bg-mobile.png",
      logo: "/assets/bubblepal.png",
      mobileTitleLinesEn: ["Unlocking", "the future of", "PLAY"],
      mobileTitleLinesZh: ["点亮每一颗", "闪耀梦想的心"],
      ctaText: t`立即购买`,
      href:
        lang === LANGUAGES.ZH
          ? "/zh/product/bubblepal"
          : "/en/product/bubblepal",
      dialogVideoUrl:
        hero?.[1]?.videoUrl ||
        (lang === LANGUAGES.ZH
          ? `${domain}/public/assets/videos/bubblepal_tvc_2405_zh.webm`
          : `${domain}/public/assets/videos/bubblepal_tvc_2405_en.webm`),
      isShowImg: false,
    },
  ];

  const renderMobile = (item: SlideItem) => (
    <div
      className="custom-em animate__animated animate__fadeInUp relative block h-screen w-full overflow-hidden bg-cover bg-center bg-no-repeat sm:hidden"
      style={{
        animationDelay: "500ms",
        backgroundImage: `url(${item.background})`,
      }}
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
          <div className="mb-5 flex justify-center">
            <Image alt="button" width={162} height={28} src={item.logo || ""} />
          </div>
          {lang === LANGUAGES.EN ? (
            <div className="desktop:text-[70px] desktop:leading-[70px] text-center text-[36px] font-bold italic leading-[36px] text-white">
              <MagicWords
                className="flex justify-center"
                delay={0.05}
                fontSize={44}
                fromColor="white"
                lineHeight={50}
                showOnce
                text={item.mobileTitleLinesEn?.[0] || ""}
              />
              <MagicWords
                className="flex justify-center"
                delay={0.05}
                fontSize={44}
                fromColor="white"
                lineHeight={50}
                showOnce
                text={item.mobileTitleLinesEn?.[1] || ""}
                totalDelay={0.5}
              />
              <div className="flex items-center justify-center gap-8">
                <MagicWords
                  className="flex justify-center"
                  delay={0.05}
                  fontSize={44}
                  fromColor="white"
                  lineHeight={50}
                  showOnce
                  text={item.mobileTitleLinesEn?.[2] || ""}
                  totalDelay={1.2}
                />
                <VideoDialog url={item.dialogVideoUrl || ""}>
                  <div
                    className="animate__animated animate__fadeInUp flex h-[45px] w-[64px] items-center justify-center rounded-[50px] border-[3px] border-white opacity-0 hover:bg-white hover:text-[#2CADE4]"
                    style={{ animationDelay: "1.95s" }}
                  >
                    <PlayIcon height={24} width={24} />
                  </div>
                </VideoDialog>
              </div>
            </div>
          ) : (
            <div className="text-[1em] font-bold text-white">
              <MagicWords
                className="flex justify-center"
                delay={0.05}
                fontSize={44}
                fromColor="white"
                lineHeight={50}
                showOnce
                text={item.mobileTitleLinesZh?.[0] || ""}
              />
              <MagicWords
                className="flex justify-center"
                delay={0.05}
                fontSize={44}
                fromColor="white"
                lineHeight={50}
                showOnce
                text={item.mobileTitleLinesZh?.[1] || ""}
                totalDelay={0.3}
              />
            </div>
          )}
          {lang === LANGUAGES.ZH && <div className="h-7 shrink-0" />}
          <div className="flex h-16 w-full items-center justify-center space-x-2">
            <a className="flex justify-center" href={item.href}>
              <div
                className={` ${lang === LANGUAGES.ZH ? "w-[144px]" : "mt-4 w-[9em]"} flex h-16 items-center justify-center rounded-full bg-[#2CADE4] hover:bg-[#1395CC]`}
              >
                <div className="w-4" />
                <p className="text-[20px] font-bold leading-[2em] text-white">
                  {item.ctaText}
                </p>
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
              <VideoDialog url={item.dialogVideoUrl || ""}>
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
      {item.isShowImg && (
        <Image
          alt="bg"
          className="!absolute inset-0 !top-1/2 left-0 z-10 !h-[50%] w-full object-cover"
          fill
          src={"/assets/mobile-banner.png"}
        />
      )}
    </div>
  );

  return (
    <Slide
      items={mobileItems}
      autoplay
      autoplayDelay={30000}
      showArrows
      renderItem={renderMobile}
    />
  );
}
