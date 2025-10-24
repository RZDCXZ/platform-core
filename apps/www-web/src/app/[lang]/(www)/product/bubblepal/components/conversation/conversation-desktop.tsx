"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import MagicWords from "src/components/magic-words";
import MouseMoveImageContainer from "src/components/mouse-move-image-container";
import { useShopDialog, useWindowSizeContext } from "src/contexts";
import useElementPosition from "src/hooks/use-element-position";
import { LANGUAGES, useLang } from "src/lib/i18n";
import styles from "./conversation.module.css";

export function ProductConversationDesktop() {
  const lang = useLang();
  const { ref, position } = useElementPosition();
  const { top } = position;
  const childRef = useRef<HTMLDivElement | null>(null);
  const previousTop = useRef(0);
  const [isBounce, setIsBounce] = useState(false);
  const { scale } = useWindowSizeContext();
  const { setIsShow } = useShopDialog();

  const [bannerHeight, setBannerHeight] = useState(1066);

  useEffect(() => {
    setBannerHeight(1066 * (scale || 1));
  }, [scale]);

  useEffect(() => {
    if (childRef.current) {
      if (top < previousTop.current && top < 160) {
        childRef.current.style.top = "-1066px";
        childRef.current.style.transition = "top 0.5s ease-in-out";
        setIsBounce(true);
      } else if (previousTop.current < top && top > 160) {
        childRef.current.style.top = "0px";
        childRef.current.style.transition = "top 0.5s ease-in-out";
        setIsBounce(false);
      }
    }
    previousTop.current = top;
  }, [top]);

  return (
    <div
      className="customMobile:hidden w-full overflow-hidden bg-white text-black"
      style={{ height: bannerHeight }}
    >
      <div
        className="relative flex h-[1066px] w-full flex-col items-center justify-center"
        style={{ transform: `scale(${scale})`, transformOrigin: "top" }}
      >
        <Image
          alt="cloud"
          className="absolute left-1/2 top-1/2 z-0 -translate-x-1/2 -translate-y-1/2"
          height={735}
          id="cloud"
          src="/assets/cloud-2.svg"
          width={1211}
        />
        <div
          className="absolute left-1/2 top-1/2 z-20 h-[1036px] w-[780px] -translate-x-1/2 -translate-y-1/2"
          id="toy"
        >
          <Image
            alt="toy"
            className="absolute left-0 top-0 size-full"
            fill
            src="/assets/toy.svg"
          />
          <div className="absolute left-1/2 top-1/2 z-10 h-[640px] w-[600px] -translate-x-1/2 -translate-y-[52%]">
            <MouseMoveImageContainer
              onClick={() => {
                setIsShow(true);
              }}
            >
              <Image
                alt="Shop Now"
                className="z-30 cursor-pointer"
                height={120}
                src={
                  lang === LANGUAGES.EN
                    ? "/assets/shop-now-en.svg"
                    : "/assets/shop-now-zh.svg"
                }
                width={120}
              />
            </MouseMoveImageContainer>
          </div>
        </div>
        <div className="absolute left-0 top-0 z-10 size-full" ref={ref}>
          <div
            className="absolute left-0 top-0 flex h-[2132px] w-full flex-col items-center justify-start"
            ref={childRef}
          >
            <div className="h-[55px]" />
            {lang === LANGUAGES.EN ? (
              <div className="relative flex h-[768px] w-[600px] flex-col items-center justify-start">
                <Image
                  alt="magic-wand"
                  className="animate__animated animate__fadeInUp absolute -left-12 -top-8 opacity-0"
                  height={138}
                  src="/assets/magic-wand.svg"
                  width={231}
                />
                <div className="h-[72px]" />
                <div className="flex items-center justify-center">
                  <div className="w-14" />
                  <MagicWords
                    className="flex items-center justify-start font-bold"
                    delay={0.02}
                    fontSize={60}
                    fromColor="black"
                    lineHeight={66}
                    text="Can"
                    totalDelay={0.02}
                  />
                  <div className="w-6" />
                  <MagicWords
                    className="-mt-10 flex w-full items-center justify-start"
                    delay={0.02}
                    displayType="block"
                    endColor="#ff3c00"
                    fontFamily="caveat"
                    fontSize={120}
                    lineHeight={120}
                    text="Magic"
                    totalDelay={0.1}
                  />
                </div>
                <MagicWords
                  className="flex items-center justify-start font-bold"
                  delay={0.02}
                  fontSize={60}
                  fromColor="black"
                  lineHeight={66}
                  text="make my toys talk?"
                  totalDelay={0.22}
                />
              </div>
            ) : (
              <div className="relative flex h-[768px] w-[480px] flex-col items-center justify-start">
                <Image
                  alt="magic-wand"
                  className="animate__animated animate__fadeInUp absolute -top-8 left-0 opacity-0"
                  height={128}
                  src="/assets/magic-wand.svg"
                  width={174}
                />
                <div className="h-[80px]" />
                <MagicWords
                  className="-mt-10 ml-[280px] flex w-full items-center justify-start"
                  delay={0.05}
                  displayType="linear"
                  endColor="#EC655C"
                  fontFamily="Muyao"
                  fontSize={105}
                  lineHeight={120}
                  marginX="-12"
                  text="魔法魔法"
                  totalDelay={0.05}
                />
                <div className="h-2" />
                <MagicWords
                  className="flex items-center justify-start font-bold"
                  delay={0.05}
                  fontSize={60}
                  fromColor="black"
                  lineHeight={66}
                  text="能否让我的玩偶开口说话 ?"
                  totalDelay={0.25}
                />
              </div>
            )}
            <div
              className={`relative w-full grow opacity-0 ${isBounce ? "animate__animated animate__fadeIn" : "opacity-0"}`}
              style={{ animationDelay: "300ms" }}
            >
              {lang === LANGUAGES.EN ? (
                <div className="absolute left-1/2 top-1/2 -translate-x-[746px] -translate-y-[268px]">
                  <MagicWords
                    className="flex items-center justify-start font-bold"
                    delay={0.02}
                    fontSize={60}
                    fromColor="black"
                    lineHeight={66}
                    text="Strange ideas"
                  />
                  <MagicWords
                    className="flex items-center justify-start font-bold"
                    delay={0.02}
                    fontSize={60}
                    fromColor="black"
                    lineHeight={66}
                    text="use it as you wish."
                    totalDelay={0.28}
                  />
                </div>
              ) : (
                <div className="absolute left-1/2 top-1/2 -translate-x-[746px] -translate-y-[268px]">
                  <MagicWords
                    className="flex items-center justify-start font-bold"
                    delay={0.05}
                    fontSize={60}
                    fromColor="black"
                    lineHeight={66}
                    text="奇特的想法，"
                  />
                  <MagicWords
                    className="flex items-center justify-start font-bold"
                    delay={0.05}
                    fontSize={60}
                    fromColor="black"
                    lineHeight={66}
                    text="随你施展。"
                    totalDelay={0.35}
                  />
                </div>
              )}
              <div className="absolute left-1/2 top-1/2 h-[309px] w-[477px] -translate-x-[748px] translate-y-6">
                <Image
                  alt="conversation"
                  className={` ${isBounce ? styles.bounce : ""} size-full`}
                  height={206}
                  src={
                    lang === LANGUAGES.EN
                      ? "/assets/conversation-1-en.svg"
                      : "/assets/conversation-1-zh.svg"
                  }
                  style={{ animationDelay: "400ms" }}
                  width={319}
                />
              </div>
              <div className="absolute left-1/2 top-1/2 h-[438px] w-[399px] -translate-y-[410px] translate-x-[136px]">
                <Image
                  alt="conversation"
                  className={`${isBounce ? styles.bounce : ""} size-full`}
                  height={292}
                  src={
                    lang === LANGUAGES.EN
                      ? "/assets/conversation-2-en.svg"
                      : "/assets/conversation-2-zh.svg"
                  }
                  width={266}
                />
              </div>
              <div className="absolute left-1/2 top-1/2 h-[279px] w-[462px] translate-x-[298px]">
                <Image
                  alt="conversation"
                  className={` ${isBounce ? styles.bounce : ""} size-full`}
                  height={185}
                  src={
                    lang === LANGUAGES.EN
                      ? "/assets/conversation-3-en.svg"
                      : "/assets/conversation-3-zh.svg"
                  }
                  style={{ animationDelay: "100ms" }}
                  width={307}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
