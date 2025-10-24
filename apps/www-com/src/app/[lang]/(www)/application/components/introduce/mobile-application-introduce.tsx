"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import MagicWords from "src/components/magic-words";
import { useWindowSizeContext } from "src/contexts";
import { ApplicationImage } from "src/features/application/type";
import { LANGUAGES, useLang } from "src/lib/i18n";

interface IntroduceBannerProps {
  images?: ApplicationImage;
}

export function ApplicationIntroduceMobile({ images }: IntroduceBannerProps) {
  const lang = useLang();
  const { scale } = useWindowSizeContext();
  const [bannerHeight, setBannerHeight] = useState(1196);
  useEffect(() => {
    setBannerHeight(1196 * (scale || 1));
  }, [scale]);

  return (
    <div
      className="customDesktop:hidden w-full overflow-hidden"
      style={{ height: bannerHeight }}
    >
      <div
        className="flex size-full flex-col items-center justify-start"
        style={{ transform: `scale(${scale})`, transformOrigin: "top" }}
      >
        <div className="h-12 shrink-0" />
        {lang === LANGUAGES.EN ? (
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
        <div className="h-2 shrink-0" />
        <div
          className={`text-center text-black ${lang === LANGUAGES.EN ? "text-sm leading-5" : "text-base leading-6"} text-nowrap`}
        >
          {lang === LANGUAGES.EN ? (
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
        <div className="h-6 shrink-0" />
        <div className="relative h-[360px] w-[384px] shrink-0 overflow-hidden rounded-[20px]">
          <Image
            alt="bg"
            className="size-full"
            fill
            src={
              images?.progressImageMobileUrl ||
              "/assets/application/introduce-1-mobile.png"
            }
          />
          <Image
            alt="basketball"
            className="absolute left-6 top-8 z-10"
            height={75}
            src="/assets/application/basketball.svg"
            width={120}
          />
          <Image
            alt="mine"
            className="absolute bottom-8 right-4 z-10"
            height={75}
            src="/assets/application/mine.svg"
            width={120}
          />
        </div>
        <div className="h-12 shrink-0" />
        {lang === LANGUAGES.EN ? (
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
        <div className="h-2 shrink-0" />
        <div
          className={`text-center text-black ${lang === LANGUAGES.EN ? "text-sm leading-5" : "text-base leading-6"} text-nowrap`}
        >
          {lang === LANGUAGES.EN ? (
            <>
              <p>Synchronize the user's current emotional state,</p>
              <p>which can better capture the user's likes or dislikes</p>
              <p>regarding different topics.</p>
              <p>Understand one's own emotions</p>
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
        <div className="h-6 shrink-0" />
        <div className="h-[360px] w-[384px]">
          <Image
            alt="introduce"
            className="size-full"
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
