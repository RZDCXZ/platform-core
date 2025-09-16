"use client";

import { Alignment, Fit, Layout, useRive } from "@rive-app/react-canvas";
import Image from "next/image";
import { useEffect, useState } from "react";
import { LANGUAGES, useLang } from "src/lib/i18n";

interface FeatureCardProps {
  context: string;
  backgroundColorClass: string;
  textColorClass: string;
  textPositionClass: string;
  imagePositionClass: string;
  imageSrc: string;
  imageTransformClass?: string;
  iconSrc?: string;
}

interface ContextProps {
  context: string;
  hover: boolean;
}

function Context({ context, hover }: ContextProps) {
  const lang = useLang();
  const [displayedText, setDisplayedText] = useState(context);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isMoving, setIsMoving] = useState(false);

  useEffect(() => {
    const interval = setInterval(() => {
      if (currentIndex < context.length && isMoving) {
        setDisplayedText((prevText) => prevText + context[currentIndex]);
        setCurrentIndex((prevIndex) => prevIndex + 1);
      } else {
        clearInterval(interval);
      }
    }, 100); // 每100毫秒显示一个字符

    return () => {
      clearInterval(interval);
    }; // 清除interval以防止内存泄漏
  }, [context, currentIndex, isMoving]);

  useEffect(() => {
    if (hover) {
      setIsMoving(false);
      setDisplayedText("");
      setCurrentIndex(0);
      setIsMoving(true);
    }
  }, [hover]);

  return (
    <div className="size-full">
      <p
        className={`text-[150%] ${lang === LANGUAGES.EN ? "italic" : ""} whitespace-pre-line text-start leading-[128%]`}
      >
        {displayedText}
      </p>
    </div>
  );
}

export function FeatureCard({
  context,
  backgroundColorClass,
  textColorClass,
  textPositionClass,
  imagePositionClass,
  imageSrc,
  imageTransformClass,
  iconSrc,
}: FeatureCardProps) {
  const [isHover, setIsHover] = useState(false);

  return (
    <div
      className="relative size-full"
      onMouseEnter={() => setIsHover(true)}
      onMouseLeave={() => setIsHover(false)}
    >
      <div className={`absolute inset-0 z-0 rounded-[30px] ${backgroundColorClass}`} />

      {/* Icon (optional) */}
      {iconSrc && (
        <div className={"absolute right-[12%] top-0 aspect-square w-[28%] -translate-y-15"}>
          <Image
            alt="quote"
            className="size-full"
            height={68}
            src={iconSrc as string}
            width={68}
          />
        </div>
      )}

      {/* Text Content */}
      <div className={`absolute z-10 ${textColorClass} ${textPositionClass}`}>
        <Context
          context={context}
          hover={isHover}
        />
      </div>

      {/* Character Image */}
      <div className={`aspect-5/4 ${imagePositionClass} z-10 h-[95%] overflow-hidden`}>
        <div className={`absolute left-0 bottom-0 h-[105%] w-full ${imageTransformClass || ""}`}>
          <RiveAnimation src={imageSrc} />
        </div>
      </div>
    </div>
  );
}
function RiveAnimation({ src }: { src: string }) {
  const { RiveComponent } = useRive({
    src,
    autoplay: true,
    layout: new Layout({
      fit: Fit.Contain,
      alignment: Alignment.Center,
    }),
  });

  return (
    <RiveComponent className="h-full w-full" />
  );
}
