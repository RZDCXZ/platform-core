"use client";

import { useEffect, useState } from "react";

import { t } from "@lingui/macro";
import Image from "next/image";

import MagicWords from "src/components/magic-words";
import { useWindowSizeContext } from "src/contexts";
import type { ApplicationImage } from "src/features/pms";

interface ComponentProps {
  lang: string;
  images?: ApplicationImage;
}

export default function ApplicationIntroduce({ lang, images }: ComponentProps) {
  const { scale } = useWindowSizeContext();
  const [bannerHeight, setBannerHeight] = useState(1194);
  useEffect(() => {
    setBannerHeight(1194 * (scale || 1));
  }, [scale]);

  return (
    <div
      className=" customMobile:hidden w-full overflow-hidden"
      style={{ height: bannerHeight }}
    >
      <div
        className="flex flex-col justify-start items-center bg-white text-black w-full h-full"
        style={{ scale, transformOrigin: "top" }}
      >
        <div className="h-6 flex-shrink-0" />
        <div className="flex justify-start items-center w-[1416px] h-[450px]">
          <div className="w-[660px] h-full flex flex-col justify-center items-end flex-shrink-0">
            {lang === "zh" ? (
              <MagicWords
                className="w-full flex justify-start items-start font-bold"
                delay={0.05}
                fontSize={32}
                fromColor="black"
                lineHeight={48}
                text="动态数据报告"
              />
            ) : (
              <>
                <MagicWords
                  className="w-full flex justify-start items-start font-bold"
                  delay={0.05}
                  fontSize={32}
                  fromColor="black"
                  lineHeight={48}
                  text="Dynamic"
                />
                <MagicWords
                  className="w-full flex justify-start items-start font-bold"
                  delay={0.05}
                  fontSize={32}
                  fromColor="black"
                  lineHeight={48}
                  text="Data Reports"
                  totalDelay={0.7}
                />
              </>
            )}
            <div className="h-6 flex-shrink-0" />
            <pre
              className={`${lang === "en" ? "font-poppins font-light" : "font-sans font-normal"} text-[24px] leading-[36px] w-full text-start`}
            >
              {t`通过聊天分析用户的对话记录，\n智能输出报告，帮助用户全面了解他们的沟通情况，\n用户可以更清晰地跟踪和评估他们的对话及互动，\n同时留下珍贵的回忆记录。`}
            </pre>
          </div>
          <div className="w-[128px] flex-shrink-0 " />
          <div className="w-[630px] h-[450px] relative flex-shrink-0">
            <Image
              alt="phone"
              className="w-full h-full"
              fill
              src={
                images?.progressImageWebUrl ||
                "/assets/application/introduce-1.png"
              }
            />
            <Image
              alt="basketball"
              className="absolute z-10 w-[240px] h-[150px] top-16 -left-[120px]"
              height={150}
              src="/assets/application/basketball.svg"
              width={240}
            />
            <Image
              alt="mine"
              className="absolute z-10 w-[240px] h-[150px] bottom-[84px] -right-[120px]"
              height={150}
              src="/assets/application/mine.svg"
              width={240}
            />
          </div>
        </div>
        <div className="h-[120px] flex-shrink-0" />
        <div className="flex justify-start items-center w-[1416px] h-[450px]">
          <div className="w-[630px] h-[450px] relative flex-shrink-0">
            <Image
              alt="child"
              className="w-full h-full"
              fill
              src={
                images?.conversationImageWebUrl ||
                "/assets/application/introduce-2.svg"
              }
            />
          </div>
          <div className="w-[160px] flex-shrink-0" />
          <div className="w-[394px] h-[300px] flex flex-col justify-center items-end ">
            {lang === "zh" ? (
              <MagicWords
                className="w-full flex justify-start items-start font-bold"
                delay={0.05}
                fontSize={32}
                fromColor="black"
                lineHeight={48}
                text="实时情绪捕捉"
              />
            ) : (
              <>
                <MagicWords
                  className="w-full flex justify-start items-start font-bold"
                  delay={0.05}
                  fontSize={32}
                  fromColor="black"
                  lineHeight={48}
                  text="Real-time"
                />
                <MagicWords
                  className="w-full flex justify-start items-start font-bold"
                  delay={0.05}
                  fontSize={32}
                  fromColor="black"
                  lineHeight={48}
                  text="Emotion Capture"
                  totalDelay={0.5}
                />
              </>
            )}
            <div className="h-6 flex-shrink-0" />
            <pre
              className={`${lang === "en" ? "font-poppins font-light" : "font-sans font-normal"} text-[24px] leading-[36px] w-full text-start`}
            >
              {t`同步用户当前的情绪状态，\n可以更好的捕捉用户对于不同话题的喜爱或者厌恶程度。\n了解自己的情绪及对话体验。`}
            </pre>
          </div>
        </div>
        <div className="h-[100px] flex-shrink-0" />
      </div>
    </div>
  );
}

export function ApplicationIntroduceMobile({ lang, images }: ComponentProps) {
  const { scale } = useWindowSizeContext();
  const [bannerHeight, setBannerHeight] = useState(1196);
  useEffect(() => {
    setBannerHeight(1196 * (scale || 1));
  }, [scale]);

  return (
    <div
      className=" customDesktop:hidden w-full overflow-hidden"
      style={{ height: bannerHeight }}
    >
      <div
        className="w-full h-full flex flex-col justify-start items-center"
        style={{ scale, transformOrigin: "top" }}
      >
        <div className="h-12 flex-shrink-0" />
        {lang === "en" ? (
          <MagicWords
            delay={0.05}
            fontSize={18}
            fromColor="black"
            lineHeight={24}
            text="Dynamic Data Reports"
          />
        ) : (
          <MagicWords
            delay={0.05}
            fontSize={20}
            fromColor="black"
            lineHeight={30}
            text="动态数据报告"
          />
        )}
        <div className="h-2 flex-shrink-0" />
        <div
          className={`text-center text-black ${lang === "en" ? "text-sm leading-5" : "text-base leading-6"} text-nowrap`}
        >
          {lang === "en" ? (
            <>
              <p>By analyzing conversations, </p>
              <p>we intelligently generate reports</p>
              <p>that help users gain a comprehensive understanding</p>
              <p>of their communication. </p>
              <p>This enables them to track their interactions</p>
              <p>while preserving precious memories.</p>
            </>
          ) : (
            <>
              <p>通过聊天分析用户的对话记录，</p>
              <p>智能输出报告，帮助用户全面了解他们的沟通情况，</p>
              <p>用户可以更清晰地跟踪和评估他们的对话及互动，</p>
              <p>同时留下珍贵的回忆记录。</p>
            </>
          )}
        </div>
        <div className="h-6 flex-shrink-0" />
        <div className="h-[360px] w-[384px] rounded-[20px] relative flex-shrink-0 overflow-hidden">
          <Image
            alt="bg"
            className="w-full h-full"
            fill
            src={
              images?.progressImageMobileUrl ||
              "/assets/application/introduce-1-mobile.png"
            }
          />
          <Image
            alt="basketball"
            className="absolute z-10 top-8 left-6"
            height={75}
            src="/assets/application/basketball.svg"
            width={120}
          />
          <Image
            alt="mine"
            className="absolute z-10 bottom-8 right-4"
            height={75}
            src="/assets/application/mine.svg"
            width={120}
          />
        </div>
        <div className="h-12 flex-shrink-0" />
        {lang === "en" ? (
          <MagicWords
            delay={0.05}
            fontSize={18}
            fromColor="black"
            lineHeight={24}
            text="Real-time Emotional Barometer"
          />
        ) : (
          <MagicWords
            delay={0.05}
            fontSize={20}
            fromColor="black"
            lineHeight={30}
            text="实时情绪捕捉"
          />
        )}
        <div className="h-2 flex-shrink-0" />
        <div
          className={`text-center text-black ${lang === "en" ? "text-sm leading-5" : "text-base leading-6"} text-nowrap`}
        >
          {lang === "en" ? (
            <>
              <p>{`Synchronize the user's current emotional state,`}</p>
              <p>{`which can better capture the user's likes or dislikes`}</p>
              <p>regarding different topics.</p>
              <p>{`Understand one's own emotions`}</p>
              <p>and conversation experiences.</p>
            </>
          ) : (
            <>
              <p>同步用户当前的情绪状态，</p>
              <p>可以更好的捕捉用户对于不同话题的喜爱或者厌恶程度。</p>
              <p>了解自己的情绪及对话体验。</p>
            </>
          )}
        </div>
        <div className="h-6 flex-shrink-0" />
        <div className="h-[360px] w-[384px]">
          <Image
            alt="introduce"
            className="w-full h-full"
            height={360}
            src={
              images?.conversationImageMobileUrl ||
              "/assets/application/introduce-2-mobile.png"
            }
            width={384}
          />
        </div>
      </div>
    </div>
  );
}
