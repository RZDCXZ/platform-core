"use client";

import Image from "next/image";
import MagicWords from "src/components/magic-words";
import { VideoDialog } from "src/components/video-dialog";
import { settings } from "src/config";
import { useShopDialog, useWindowSizeContext } from "src/contexts";

import { LANGUAGES, useLang } from "src/lib/i18n";
import { WatchVideo } from "./watch-video";

interface ComponentProps {
  videoUrl?: string;
}

export function ProductHero({ videoUrl }: ComponentProps) {
  const lang = useLang();
  const domain = settings.static.endpoint;
  // const [isPlayingVideo, setIsPlayingVideo] = useState(false);
  // const handelVideoEnd = () => setIsPlayingVideo(false);
  const { setIsShow } = useShopDialog();
  const { scale } = useWindowSizeContext();
  let defaultVideoUrl = videoUrl;
  if (!defaultVideoUrl) {
    defaultVideoUrl =
      lang === LANGUAGES.ZH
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
      <div className="customMobile:hidden flex h-screen w-full items-center justify-center">
        <div className="animate__animated animate__fadeIn relative size-full bg-[url('/assets/home-product-hero-banner-bg.png')] bg-cover bg-center bg-no-repeat">
          <div
            className="flex flex-col items-center justify-start"
            style={{ scale, transformOrigin: "center" }}
          >
            <Image
              alt="home-product-hero-banner-text"
              className="animate__animated animate__fadeInDown mt-40 inline-block max-w-[90vw]"
              height={45}
              src="/assets/home-product-hero-banner-text.svg"
              width={281}
            />
            {lang === LANGUAGES.EN ? (
              <MagicWords
                fontFamily="Caveat"
                fontSize={135}
                fromColor="black"
                lineHeight={150}
                text="Hugging Every Fun Thought."
              />
            ) : (
              <MagicWords
                className="mt-2 flex w-full items-center justify-center"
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
            className="animate__animated animate__fadeInDown absolute bottom-[12%] flex w-full items-center justify-center space-x-4"
            style={{ scale, transformOrigin: "center" }}
          >
            <div className="text-center">
              <VideoDialog url={defaultVideoUrl || ""}>
                <WatchVideo
                  className="h-[80px] w-[264px] text-[22px] leading-8"
                />
              </VideoDialog>
            </div>
            <div
              className="flex h-[80px] w-[264px] cursor-pointer items-center justify-center rounded-full bg-black"
              onClick={() => {
                setIsShow(true);
              }}
            >
              {lang === LANGUAGES.EN ? (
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

export function ProductHeroMobile({ videoUrl }: ComponentProps) {
  const lang = useLang();
  const domain = settings.static.endpoint;
  const { setIsShow } = useShopDialog();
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
          style={{ scale, transformOrigin: "top left" }}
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
                      setIsShow(true);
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
                      setIsShow(true);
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
