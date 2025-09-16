"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import MagicWords from "src/components/magic-words";
import { useWindowSizeContext } from "src/contexts";

import { LANGUAGES, useLang } from "src/lib/i18n";
import { ContextGrid, WaveButton } from "./animations";
import styles from "./story.module.css";

interface ComponentProps {
  dict: any;
}
const delay = (ms: number) =>
  new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
export function ProductStoryDesktop({ dict }: ComponentProps) {
  const lang = useLang();
  const [tab1, setTab1] = useState(false);
  const [tab2, setTab2] = useState(false);
  const [slide1, setSlide1] = useState(false);
  const [slide2, setSlide2] = useState(false);
  const [slide3, setSlide3] = useState(false);
  const [slide4, setSlide4] = useState(false);
  const [fadeOut1, setFadeOut1] = useState(false);
  const [fadeOut2, setFadeOut2] = useState(false);
  const [moving1, setMoving1] = useState(false);
  const [moving2, setMoving2] = useState(false);
  const [moving3, setMoving3] = useState(false);

  const { scale } = useWindowSizeContext();

  const [bannerHeight, setBannerHeight] = useState(1230);

  useEffect(() => {
    setBannerHeight(1230 * (scale || 1));
  }, [scale]);

  useEffect(() => {
    async function runAnimationSequence() {
      setSlide1(false);
      setSlide2(false);
      setSlide3(false);
      setSlide4(false);
      setFadeOut1(false);
      setFadeOut2(false);
      setMoving1(false);
      setMoving2(false);
      setMoving3(false);
      // sequence
      await delay(500);
      setTab1(true);
      setSlide1(true);
      await delay(500);
      setMoving1(true);
      lang === LANGUAGES.EN ? await delay(4500) : await delay(3000);
      setFadeOut1(true);
      await delay(1000);
      setTab1(false);
      await delay(500);
      setTab2(true);
      setSlide2(true);
      await delay(500);
      setMoving2(true);
      lang === LANGUAGES.EN ? await delay(6000) : await delay(3000);
      setSlide4(true);
      await delay(200);
      setSlide3(true);
      await delay(500);
      setMoving3(true);
      if (lang === LANGUAGES.EN) {
        await delay(7800);
        setTab2(false);
        await delay(200);
      } else {
        await delay(3000);
      }
      setSlide4(true);
      setFadeOut2(true);
      if (lang === LANGUAGES.ZH) {
        await delay(300);
        setTab2(false);
      }
    }

    runAnimationSequence();
    const interval = setInterval(
      async () => {
        await runAnimationSequence();
      },
      lang === LANGUAGES.EN ? 23200 : 13200,
    );

    return () => {
      clearInterval(interval);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- 历史遗留问题
  }, []);

  return (
    <div
      className="customMobile:hidden w-full overflow-hidden bg-white text-black"
      style={{ height: bannerHeight }}
    >
      <div
        className="relative flex size-full flex-col items-center justify-start"
        style={{ scale, transformOrigin: "top" }}
      >
        <div className="h-[160px] shrink-0" />
        <div className="absolute left-0 -z-10 size-full">
          <Image
            alt="cloud"
            className="absolute left-[-3%] top-[3%] h-[1083px] w-[1128px]"
            height={1083}
            src="/assets/cloud.svg"
            width={1128}
          />
          <Image
            alt="cloud-1"
            className="absolute right-[-8%] top-[-20%] h-[1230px] w-[1191px]"
            height={1230}
            src="/assets/cloud-1.svg"
            width={1191}
          />
        </div>
        {lang === LANGUAGES.EN ? (
          <div className="flex flex-col items-center justify-center">
            <div className="flex items-center justify-center">
              <MagicWords
                className="flex w-full items-center justify-start font-bold"
                delay={0.05}
                fontSize={60}
                fromColor="black"
                lineHeight={66}
                text="Create"
              />
              <div className="w-2" />
              <MagicWords
                className="-mt-6 flex w-full items-center justify-start"
                delay={0.05}
                displayType="block"
                endColor="#ff3c00"
                fontFamily="caveat"
                fontSize={150}
                lineHeight={150}
                text="Amazing Stories"
                totalDelay={0.35}
              />
            </div>
            <MagicWords
              className="flex w-full items-center justify-center font-bold"
              delay={0.05}
              fontSize={60}
              fromColor="black"
              lineHeight={66}
              text="together"
            />
            <div className="h-[22px]" />
            <p className="text-2xl font-light leading-[36px]">
              BubblePal can not only tell you moving stories
            </p>
            <p className="text-2xl font-light leading-[36px]">
              but also "interact the story" with you and participate in the
              creation of the story.
            </p>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center">
            <div className="flex items-center justify-center">
              <MagicWords
                className="flex items-center justify-start font-normal"
                delay={0.1}
                displayType="linear"
                endColor="#EC655C"
                fontFamily="Muyao"
                fontSize={105}
                lineHeight={120}
                marginX="-14"
                text="好故事"
              />
              <div className="w-2" />
              <MagicWords
                className="flex w-full items-center justify-center font-bold"
                delay={0.1}
                fontSize={60}
                fromColor="black"
                lineHeight={66}
                text="要和你一起讲"
                totalDelay={0.4}
              />
            </div>

            <div className="h-6" />
            <p className="text-2xl font-light leading-[36px]">
              BubblePal
              不仅可以为你讲述动人的故事，更能与你一起「互动故事」，一同参与故事的创作。
            </p>
          </div>
        )}

        <div className="h-[42px] shrink-0" />

        <div className="relative h-[600px] w-[1050px]">
          <Image
            alt="conversation"
            height={600}
            src="/assets/conversation.png"
            width={1050}
          />
          <div className="absolute bottom-[60px] right-[180px] z-10 flex size-[75px] items-center justify-center">
            <WaveButton shouldAnimate={tab1} size={75} />
          </div>
          <div className="absolute left-[210px] top-[420px] z-10 flex size-[75px] items-center justify-center">
            <WaveButton shouldAnimate={tab2} size={75} />
          </div>
          <div
            className={`absolute -right-[300px] bottom-[100px] z-10 flex h-[153px] w-[462px] flex-col items-center justify-center opacity-0 ${slide1 ? styles.slideUp : ""} ${fadeOut1 ? styles.fadeOut : ""}`}
            style={{
              backgroundImage: 'url("/assets/dialog-rocket.svg")',
              backgroundSize: "cover",
              backgroundPosition: "center",
            }}
          >
            <ContextGrid
              className={`absolute left-16 top-[62px] text-[24px] leading-[32px] ${lang === LANGUAGES.EN ? "font-loveya" : "font-kaisei left-12"}`}
              context={dict["Product Stories Dialog 1"]}
              isMoving={moving1}
            />
          </div>
          <div
            className={`absolute -left-[360px] top-[280px] z-10 flex h-[189px] w-[522px] items-center justify-center opacity-0 ${slide2 ? styles.slideUp : ""} ${slide4 ? styles.slideUpHigher : ""} ${fadeOut2 ? styles.fadeOutAfterMove : ""}`}
            style={{
              backgroundImage: 'url("/assets/dialog-star.svg")',
              backgroundSize: "cover",
              backgroundPosition: "center",
            }}
          >
            <ContextGrid
              className={`absolute ${lang === LANGUAGES.ZH ? "left-[120px] top-[42px]" : "left-[120px] top-[34px]"} text-[24px] leading-[32px] ${lang === LANGUAGES.EN ? "font-loveya" : "font-kaisei"}`}
              context={dict["Product Stories Dialog 2"]}
              isMoving={moving2}
            />
          </div>
          <div
            className={`absolute -left-[360px] top-[280px] z-10 flex h-[153px] w-[528px] items-center justify-center opacity-0 ${slide3 ? styles.slideUp : ""} ${fadeOut2 ? styles.fadeOut : ""}`}
            style={{
              backgroundImage: 'url("/assets/dialog.svg")',
              backgroundSize: "cover",
              backgroundPosition: "center",
            }}
          >
            <ContextGrid
              className={`absolute left-10 ${lang === LANGUAGES.ZH ? "left-14 top-[40px]" : "top-8"} text-[24px] leading-[32px] ${lang === LANGUAGES.EN ? "font-loveya" : "font-kaisei"}`}
              context={dict["Product Stories Dialog 3"]}
              isMoving={moving3}
            />
          </div>
        </div>

        <div className="h-[120px]" />
      </div>
    </div>
  );
}
