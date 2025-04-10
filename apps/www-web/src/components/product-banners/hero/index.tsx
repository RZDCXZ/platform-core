"use client";

import Image from "next/image";

import MagicWords from "src/components/magic-words";
import { VideoDialog } from "src/components/video-dialog";
import { settings } from "src/config";
import { useShopDialog, useWindowSizeContext } from "src/contexts";

import { WatchVideo } from "./watch-video";

interface ComponentProps {
  lang: string;
  videoUrl?: string;
}

export function ProductHero({ lang, videoUrl }: ComponentProps) {
  const domain = settings.static.endpoint;
  // const [isPlayingVideo, setIsPlayingVideo] = useState(false);
  // const handelVideoEnd = () => setIsPlayingVideo(false);
  const { setIsShow } = useShopDialog();
  const { scale } = useWindowSizeContext();
  let defaultVideoUrl = videoUrl;
  if (!defaultVideoUrl) {
    defaultVideoUrl =
      lang === "zh"
        ? `${domain}/public/assets/videos/bubblepal_tvc_2405_s3_zh.webm`
        : `${domain}/public/assets/videos/bubblepal_tvc_2405_s3_en.webm`;
  }
  return (
    <>
      {/* <div
        className={`w-full h-screen absolute left-0 top-0 ${isPlayingVideo ? '' : 'animate__animated animate__fadeOut'}`}
      >
        {isPlayingVideo ? (
          <BackgroundVideo
            src={'https://static.haivivi.com/public/assets/videos/bubblepal_tvc_2405_s2.webm'}
            loop={false}
            onEnded={handelVideoEnd}
          />
        ) : null}
      </div> */}
      <div className=" customMobile:hidden w-full h-screen flex justify-center items-center">
        <div
          className={`animate__animated animate__fadeIn w-full h-full bg-cover bg-center bg-no-repeat bg-[url('/assets/home-product-hero-banner-bg.png')] relative`}
        >
          <div
            className="flex flex-col justify-start items-center"
            style={{ scale, transformOrigin: "center" }}
          >
            <Image
              alt="home-product-hero-banner-text"
              className="animate__animated animate__fadeInDown mt-40 inline-block max-w-[90vw]"
              height={45}
              src="/assets/home-product-hero-banner-text.svg"
              width={281}
            />
            {lang === "en" ? (
              <MagicWords
                fontFamily="Caveat"
                fontSize={135}
                fromColor="black"
                lineHeight={150}
                text="Hugging Every Fun Thought."
              />
            ) : (
              <MagicWords
                className="w-full flex justify-center items-center mt-2"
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
            className="absolute bottom-[12%] w-full animate__animated animate__fadeInDown flex justify-center items-center space-x-4"
            style={{ scale, transformOrigin: "center" }}
          >
            <div className="text-center ">
              <VideoDialog url={defaultVideoUrl || ""}>
                <WatchVideo
                  className="w-[264px] h-[80px] text-[22px] leading-8"
                  lang={lang}
                />
              </VideoDialog>
            </div>
            <div
              className="w-[264px] h-[80px] rounded-full bg-black justify-center items-center flex cursor-pointer"
              onClick={() => {
                setIsShow(true);
              }}
            >
              {lang === "en" ? (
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
        {/* {isPlayingVideo ? null : (
          <div
            className={`animate__animated animate__fadeIn w-full h-screen bg-white bg-cover bg-center bg-no-repeat bg-[url('/assets/home-product-hero-banner-bg.svg')] relative`}
          >
            <div className="text-center">
              <Image
                src={
                  lang === 'en'
                    ? '/assets/home-product-hero-banner-text.svg'
                    : '/assets/home-product-hero-banner-text-zh.svg'
                }
                className="animate__animated animate__fadeInDown mt-32 inline-block max-w-[90vw]"
                width={867}
                height={128}
                alt="home-product-hero-banner-text"
              />
            </div>
            <div className="text-center absolute bottom-[12%] w-full animate__animated animate__fadeInDown">
              <VideoDialog
                url={
                  lang === 'zh'
                    ? 'https://static.haivivi.com/public/assets/videos/bubblepal_tvc_2405_zh.webm'
                    : 'https://static.haivivi.com/public/assets/videos/bubblepal_tvc_2405_en.webm'
                }
              >
                <WatchVideo lang={lang} />
              </VideoDialog>
            </div>
          </div>
        )} */}
      </div>
    </>
  );
}

export function ProductHeroMobile({ lang, videoUrl }: ComponentProps) {
  const domain = settings.static.endpoint;
  const { setIsShow } = useShopDialog();
  const { scale } = useWindowSizeContext();
  let defaultVideoUrl = videoUrl;
  if (!defaultVideoUrl) {
    defaultVideoUrl =
      lang === "zh"
        ? `${domain}/public/assets/videos/bubblepal_tvc_2405_s3_zh.webm`
        : `${domain}/public/assets/videos/bubblepal_tvc_2405_s3_en.webm`;
  }
  return (
    <div className="w-full h-screen customDesktop:hidden overflow-hidden">
      <div className="w-full h-full bg-white bg-cover bg-center bg-no-repeat bg-[url('/assets/product-hero-mobile.png')] flex items-end">
        <div
          className=" w-full h-1/2 pt-[87px] pl-[55px]"
          style={{ scale, transformOrigin: "top left" }}
        >
          <div className="w-full h-full flex flex-col justify-start items-start ">
            <Image
              alt="bubblepal"
              height={20}
              src="/assets/home-product-hero-banner-text.svg"
              width={125}
            />
            <div className="h-8" />
            <div
              className={`${lang === "en" ? "font-caveat" : "font-muyao"}  text-[56px] text-start leading-[56px] text-black`}
            >
              {lang === "zh" ? (
                <>
                  <div className=" tracking-[-12px]">回应每一个</div>
                  <div className=" text-[100px] tracking-[-24px] -ml-2 mt-6">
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
            <div className="w-full h-[58px] flex justify-start items-center space-x-2">
              <VideoDialog url={defaultVideoUrl || ""}>
                <WatchVideo
                  className={`w-[183px] h-[56px] ${lang === "zh" ? " text-[20px] leading-[30px]" : " text-[17px] leading-[22px]"}`}
                  iconSize={28}
                  lang={lang}
                />
              </VideoDialog>
              <div className="w-32 h-[56px] bg-black rounded-full flex justify-center items-center">
                {lang === "en" ? (
                  <div
                    className="w-[93px] h-[28px]"
                    onClick={() => {
                      setIsShow(true);
                    }}
                  >
                    <Image
                      alt="shopNow"
                      className="w-full h-full"
                      height={28}
                      src="/assets/art-fonts-svg/shop-now-en.svg"
                      width={93}
                    />
                  </div>
                ) : (
                  <div
                    className="w-[80px] h-[30px]"
                    onClick={() => {
                      setIsShow(true);
                    }}
                  >
                    <Image
                      alt="shopNow"
                      className="w-full h-full"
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
