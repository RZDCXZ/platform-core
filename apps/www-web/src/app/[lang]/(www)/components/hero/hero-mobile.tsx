"use client";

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
      mobileTitleLinesEn: ["Play must go on!"],
      mobileTitleLinesZh: ["奇思妙想不设限"],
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
      mobileTitleLinesEn: ["Hugging every", "fun thoughts"],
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
          <div
            className={`${(lang === LANGUAGES.EN && item.mobileTitleLinesEn?.length === 1) || (lang === LANGUAGES.ZH && item.mobileTitleLinesZh?.length === 1) ? "-mb-2" : "mb-5"} flex justify-center`}
          >
            <Image alt="button" width={162} height={28} src={item.logo || ""} />
          </div>
          <div className="h-20 text-center text-[44px] font-bold leading-[40px] text-white">
            {lang === LANGUAGES.EN ? (
              <>
                <MagicWords
                  className="flex justify-center"
                  delay={0.05}
                  fontSize={36}
                  fromColor="white"
                  lineHeight={item.mobileTitleLinesEn?.length === 1 ? 80 : 40}
                  showOnce
                  text={item.mobileTitleLinesEn?.[0] || ""}
                />
                <MagicWords
                  className="flex justify-center"
                  delay={0.05}
                  fontSize={36}
                  fromColor="white"
                  lineHeight={40}
                  showOnce
                  text={item.mobileTitleLinesEn?.[1] || ""}
                  totalDelay={0.5}
                />
              </>
            ) : (
              <>
                <MagicWords
                  className="flex justify-center"
                  delay={0.05}
                  fontSize={36}
                  fromColor="white"
                  lineHeight={item.mobileTitleLinesZh?.length === 1 ? 80 : 50}
                  showOnce
                  text={item.mobileTitleLinesZh?.[0] || ""}
                />
                <MagicWords
                  className="flex justify-center"
                  delay={0.05}
                  fontSize={36}
                  fromColor="white"
                  lineHeight={50}
                  showOnce
                  text={item.mobileTitleLinesZh?.[1] || ""}
                  totalDelay={0.3}
                />
              </>
            )}
          </div>
          <div className={`${lang === LANGUAGES.ZH && item.mobileTitleLinesZh?.length === 1 ? "h-0" : "h-8"} shrink-0`} />
          <div className="flex h-16 w-full items-center justify-center space-x-2">
            <a className="flex justify-center" href={item.href}>
              <div className="flex h-16 w-[144px] items-center justify-center rounded-full bg-[#2CADE4] hover:bg-[#1395CC]">
                <div className="w-2" />
                <p className="text-[20px] font-bold text-white">
                  {item.ctaText}
                </p>
                <Image
                  alt="button"
                  height={32}
                  width={32}
                  src="/assets/small-arrow-right-white.svg"
                />
              </div>
            </a>
            <VideoDialog url={item.dialogVideoUrl || ""}>
              <div className="flex h-16 w-[144px] items-center justify-center space-x-3 rounded-full border-2 border-white text-[20px] font-bold">
                <p>{lang === LANGUAGES.ZH ? "观看视频" : "Video"}</p>
                <Image
                  alt="icon"
                  height={16}
                  src="/assets/play-icon.svg"
                  width={14}
                />
              </div>
            </VideoDialog>
          </div>
          <div className="h-[13.5%]" />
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
