"use client";

import Image from "next/image";
import { VideoDialog } from "src/components/video-dialog";
import { settings, SHOP_URL } from "src/config";
import { useWindowSizeContext } from "src/contexts";

import { LANGUAGES, useLang } from "src/lib/i18n";
import { WatchVideo } from "./watch-video";

interface ComponentProps {
  videoUrl?: string;
}

export function ProductHeroMobile({ videoUrl }: ComponentProps) {
  const lang = useLang();
  const domain = settings.static.endpoint;
  const { scale } = useWindowSizeContext();
  let defaultVideoUrl = videoUrl;
  if (!defaultVideoUrl) {
    defaultVideoUrl =
      lang === LANGUAGES.ZH
        ? `${domain}/public/assets/videos/bubblepal_tvc_2405_s3_zh.webm`
        : `${domain}/public/assets/videos/bubblepal_tvc_2405_s3_en.webm`;
  }
  return (
    <div className="customDesktop:hidden h-screen w-full overflow-hidden">
      <div className="flex size-full items-end bg-white bg-[url('/assets/product-hero-mobile.png')] bg-cover bg-center bg-no-repeat">
        <div
          className="h-1/2 w-full pl-[55px] pt-[87px]"
          style={{ transform: `scale(${scale})`, transformOrigin: "top left" }}
        >
          <div className="flex size-full flex-col items-start justify-start">
            <Image
              alt="bubblepal"
              height={20}
              src="/assets/home-product-hero-banner-text.svg"
              width={125}
            />
            <div className="h-8" />
            <div
              className={`${lang === LANGUAGES.EN ? "font-caveat" : "font-muyao"} text-start text-[56px] leading-[56px] text-black`}
            >
              {lang === LANGUAGES.ZH ? (
                <>
                  <div className="tracking-[-12px]">回应每一个</div>
                  <div className="-ml-2 mt-6 text-[100px] tracking-[-24px]">
                    奇思妙想
                  </div>
                </>
              ) : (
                <>
                  <div>Hugging</div>
                  <div>every</div>
                  <div>fun thought.</div>
                </>
              )}
            </div>
            <div className="h-[32px]" />
            <div className="flex h-[58px] w-full items-center justify-start space-x-2">
              <VideoDialog url={defaultVideoUrl || ""}>
                <WatchVideo
                  className={`h-[56px] w-[183px] ${lang === LANGUAGES.ZH ? "text-[20px] leading-[30px]" : "text-[17px] leading-[22px]"}`}
                  iconSize={28}
                />
              </VideoDialog>
              <div className="flex h-[56px] w-32 items-center justify-center rounded-full bg-black">
                {lang === LANGUAGES.EN ? (
                  <div
                    className="h-[28px] w-[93px]"
                    onClick={() => {
                      window.open(SHOP_URL, "_blank");
                    }}
                  >
                    <Image
                      alt="shopNow"
                      className="size-full"
                      height={28}
                      src="/assets/art-fonts-svg/shop-now-en.svg"
                      width={93}
                    />
                  </div>
                ) : (
                  <div
                    className="h-[30px] w-[80px]"
                    onClick={() => {
                      window.open(SHOP_URL, "_blank");
                    }}
                  >
                    <Image
                      alt="shopNow"
                      className="size-full"
                      height={30}
                      src="/assets/art-fonts-svg/shop-now-zh.svg"
                      width={80}
                    />
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
