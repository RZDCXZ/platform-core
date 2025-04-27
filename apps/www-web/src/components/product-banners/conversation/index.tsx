"use client";

import { useEffect, useRef, useState } from "react";

import Image from "next/image";

import MagicWords from "src/components/magic-words";
import MouseMoveImageContainer from "src/components/mouse-move-image-container";
import { useShopDialog, useWindowSizeContext } from "src/contexts";
import useElementPosition from "src/hooks/use-element-position";

import styles from "./conversation.module.css";

interface ComponentProps {
  lang: string;
  dict: any;
}
export function ProductConversation({ lang }: ComponentProps) {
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
      className=" customMobile:hidden bg-white w-full text-black  overflow-hidden"
      style={{ height: bannerHeight }}
    >
      <div
        className="w-full h-[1066px] flex flex-col justify-center items-center  relative "
        style={{ scale, transformOrigin: "top" }}
      >
        <Image
          alt="cloud"
          className=" absolute top-1/2 left-1/2 z-0 -translate-x-1/2 -translate-y-1/2 "
          height={735}
          id="cloud"
          src="/assets/cloud-2.svg"
          width={1211}
        />
        <div
          className=" w-[780px] h-[1036px] absolute top-1/2 left-1/2 z-20 -translate-x-1/2 -translate-y-1/2"
          id="toy"
        >
          <Image
            alt="toy"
            className="w-full h-full top-0 left-0 absolute"
            fill
            src="/assets/toy.svg"
          />
          <div className=" w-[600px] h-[640px] top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 absolute z-10">
            <MouseMoveImageContainer
              onClick={() => {
                setIsShow(true);
              }}
            >
              <Image
                alt="Shop Now"
                className="z-30 cursor-pointer "
                height={120}
                src={
                  lang === "en"
                    ? "/assets/shop-now-en.svg"
                    : "/assets/shop-now-zh.svg"
                }
                width={120}
              />
            </MouseMoveImageContainer>
          </div>
        </div>
        <div className=" absolute top-0 left-0 w-full h-full z-10" ref={ref}>
          <div
            className="absolute w-full h-[2132px] flex flex-col justify-start items-center left-0 top-0"
            ref={childRef}
          >
            <div className="h-[72px]" />
            {lang === "en" ? (
              <div className="relative w-[600px] h-[768px] flex flex-col justify-start items-center">
                <Image
                  alt="magic-wand"
                  className=" absolute -left-12 -top-8 opacity-0 animate__animated animate__fadeInUp"
                  height={138}
                  src="/assets/magic-wand.svg"
                  width={231}
                />
                <div className="h-[72px]" />
                <div className=" flex justify-center items-center">
                  <div className="w-14" />
                  <MagicWords
                    className=" flex justify-start items-center font-bold"
                    delay={0.02}
                    fontSize={60}
                    fromColor="black"
                    lineHeight={66}
                    text="Can"
                    totalDelay={0.02}
                  />
                  <div className="w-6" />
                  <MagicWords
                    className="w-full flex justify-start items-center -mt-10"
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
                  className=" flex justify-start items-center font-bold"
                  delay={0.02}
                  fontSize={60}
                  fromColor="black"
                  lineHeight={66}
                  text="make my toys talk?"
                  totalDelay={0.22}
                />
              </div>
            ) : (
              <div className="relative  w-[480px] h-[768px] flex flex-col justify-start items-center">
                <Image
                  alt="magic-wand"
                  className=" absolute left-0 -top-8 opacity-0 animate__animated animate__fadeInUp"
                  height={128}
                  src="/assets/magic-wand.svg"
                  width={174}
                />
                <div className="h-[80px]" />
                <MagicWords
                  className="w-full flex justify-start items-center -mt-10 ml-[280px]"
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
                  className=" flex justify-start items-center font-bold"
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
              className={`w-full flex-grow relative opacity-0 ${isBounce ? "animate__animated animate__fadeIn" : "opacity-0"}`}
              style={{ animationDelay: "300ms" }}
            >
              {lang === "en" ? (
                <div className="absolute top-1/2 left-1/2 transform -translate-x-[746px] -translate-y-[268px] ">
                  <MagicWords
                    className=" flex justify-start items-center font-bold"
                    delay={0.02}
                    fontSize={60}
                    fromColor="black"
                    lineHeight={66}
                    text="Strange ideas"
                  />
                  <MagicWords
                    className=" flex justify-start items-center font-bold"
                    delay={0.02}
                    fontSize={60}
                    fromColor="black"
                    lineHeight={66}
                    text="use it as you wish."
                    totalDelay={0.28}
                  />
                </div>
              ) : (
                <div className="absolute top-1/2 left-1/2 transform -translate-x-[746px] -translate-y-[268px] ">
                  <MagicWords
                    className=" flex justify-start items-center font-bold"
                    delay={0.05}
                    fontSize={60}
                    fromColor="black"
                    lineHeight={66}
                    text="奇特的想法，"
                  />
                  <MagicWords
                    className=" flex justify-start items-center font-bold"
                    delay={0.05}
                    fontSize={60}
                    fromColor="black"
                    lineHeight={66}
                    text="随你施展。"
                    totalDelay={0.35}
                  />
                </div>
              )}
              <div className="absolute w-[477px] h-[309px] top-1/2 left-1/2 transform -translate-x-[748px] translate-y-6">
                <Image
                  alt="conversation"
                  className={`  ${isBounce ? styles.bounce : ""} w-full h-full`}
                  height={206}
                  src={
                    lang === "en"
                      ? "/assets/conversation-1-en.svg"
                      : "/assets/conversation-1-zh.svg"
                  }
                  style={{ animationDelay: "400ms" }}
                  width={319}
                />
              </div>
              <div className="absolute w-[399px] h-[438px] top-1/2 left-1/2 transform translate-x-[136px] -translate-y-[410px] ">
                <Image
                  alt="conversation"
                  className={`${isBounce ? styles.bounce : ""} w-full h-full`}
                  height={292}
                  src={
                    lang === "en"
                      ? "/assets/conversation-2-en.svg"
                      : "/assets/conversation-2-zh.svg"
                  }
                  width={266}
                />
              </div>
              <div className="absolute w-[462px] h-[279px] top-1/2 left-1/2 transform translate-x-[298px]  ">
                <Image
                  alt="conversation"
                  className={` ${isBounce ? styles.bounce : ""} w-full h-full`}
                  height={185}
                  src={
                    lang === "en"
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

export function ProductConversationMobile({ lang }: ComponentProps) {
  const { scale } = useWindowSizeContext();
  const [bannerHeight, setBannerHeight] = useState(492);
  useEffect(() => {
    setBannerHeight(492 * (scale || 1));
  }, [scale]);

  return (
    <div
      className=" customDesktop:hidden bg-white w-full text-black overflow-hidden"
      style={{ height: bannerHeight }}
    >
      <div
        className="w-full h-full relative"
        style={{ scale, transformOrigin: "center" }}
      >
        <div className=" absolute top-1/2 left-1/2 z-0 -translate-x-1/2 -translate-y-1/2 w-[430px] h-[518px] bg-[url('/assets/cloud-3.svg')]" />
        <div
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 mt-6 z-20 w-[384px] h-[348px] bg-[url('/assets/toy-mobile.png')] bg-center bg-cover bg-no-repeat"
          style={{ scale, transformOrigin: "center" }}
        />

        {lang === "en" ? (
          <div className="w-full flex flex-col justify-start items-center absolute top-3 left-0 z-10">
            <div className="w-full h-full flex justify-center items-end">
              <Image
                alt="magic-wand"
                className=" animate__animated animate__fadeInUp -ml-20"
                height={69}
                src="/assets/magic-wand.svg"
                width={116}
              />
              <MagicWords
                className=" flex justify-start items-center font-bold -ml-8"
                delay={0.02}
                fontSize={24}
                fromColor="black"
                lineHeight={30}
                text="Can"
                totalDelay={0.02}
              />
              <MagicWords
                className=" flex justify-start items-center -mb-3 ml-1"
                delay={0.02}
                displayType="block"
                endColor="#ff3c00"
                fontFamily="caveat"
                fontSize={50}
                lineHeight={75}
                text="Magic"
                totalDelay={0.1}
              />
            </div>
            <MagicWords
              className=" flex justify-start items-center font-bold"
              delay={0.02}
              fontSize={24}
              fromColor="black"
              lineHeight={30}
              text="make my toys talk?"
              totalDelay={0.22}
            />
          </div>
        ) : (
          <div className="w-full flex flex-col justify-start items-center absolute top-3 left-0 z-10">
            <div className="w-full h-full flex justify-center items-end -mt-4">
              <Image
                alt="magic-wand"
                className=" animate__animated animate__fadeInUp -ml-12"
                height={69}
                src="/assets/magic-wand.svg"
                width={116}
              />
              <MagicWords
                className=" flex justify-start items-center -mb-6 -ml-6"
                delay={0.05}
                displayType="linear"
                fontFamily="Muyao"
                fontSize={50}
                lineHeight={75}
                marginX="-6"
                text="魔法魔法"
                totalDelay={0.05}
              />
            </div>
            <MagicWords
              className=" flex justify-start items-center font-bold mt-2"
              delay={0.05}
              fontSize={30}
              fromColor="black"
              lineHeight={40}
              text="能否让玩偶开口说话"
              totalDelay={0.25}
            />
          </div>
        )}
      </div>
    </div>
  );
}
