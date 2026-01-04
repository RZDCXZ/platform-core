"use client";

import { ChevronLeftIcon, ChevronRightIcon } from "@heroicons/react/20/solid";
import Autoplay from "embla-carousel-autoplay";
import useEmblaCarousel from "embla-carousel-react";
import Image from "next/image";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { useWindowSize } from "react-use";

export interface SlideItem {
  id: string | number;
  background: string;
  titleEn?: string[];
  titleZh?: string[];
  ctaText?: string;
  mobileTitleLinesEn?: string[];
  mobileTitleLinesZh?: string[];
  logo?: string;
  videoSrc?: string;
  href?: string;
  dialogVideoUrl?: string;
  isShowImg?: boolean;
}

type SlideProps = {
  items?: SlideItem[];
  images?: string[];
  className?: string;
  autoplay?: boolean;
  autoplayDelay?: number;
  showArrows?: boolean;
  showDots?: boolean;
  renderItem?: (item: SlideItem, index: number) => React.ReactNode;
};

export function Slide({
  items,
  images,
  className,
  children,
  autoplay = true,
  autoplayDelay = 3000,
  showArrows = true,
  showDots = true,
  renderItem,
}: React.PropsWithChildren<SlideProps>) {
  const [emblaRef, emblaApi] = useEmblaCarousel(
    {
      loop: true,
      align: "start",
      dragFree: false,
    },
    autoplay
      ? [
          Autoplay({
            delay: autoplayDelay,
            playOnInit: true,
            stopOnInteraction: false, //禁用交互后停止自动播放
          }),
        ]
      : [],
  );

  const containerRef = useRef<HTMLDivElement | null>(null);
  const hideTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [showControls, setShowControls] = useState(false);

  const [current, setCurrent] = useState(0);
  const [count, setCount] = useState(0);
  const [scale, setScale] = useState(1);

  useEffect(() => {
    if (!emblaApi) return;
    const update = () => {
      setCurrent(emblaApi.selectedScrollSnap());
      setCount(emblaApi.scrollSnapList().length);
    };
    update();
    emblaApi.on("select", update);
    emblaApi.on("reInit", update);
    return () => {
      emblaApi.off("select", update);
      emblaApi.off("reInit", update);
    };
  }, [emblaApi]);

  const { width } = useWindowSize();
  useEffect(() => {
    if (!width) return;
    if (width < 1920 && width >= 431) {
      setScale(width / 1920);
    } else if (width < 431) {
      setScale(1 / 2);
    } else {
      setScale(1);
    }
  }, [width]);

  const scrollPrev = useCallback(() => emblaApi?.scrollPrev(), [emblaApi]);
  const scrollNext = useCallback(() => emblaApi?.scrollNext(), [emblaApi]);

  const scheduleHide = useCallback(() => {
    if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
    hideTimerRef.current = setTimeout(() => setShowControls(false), 2000);
  }, []);

  const handleMouseMove = useCallback(() => {
    setShowControls(true);
    scheduleHide();
  }, [scheduleHide]);

  const handleMouseEnter = useCallback(() => {
    setShowControls(true);
    scheduleHide();
  }, [scheduleHide]);

  const handleMouseLeave = useCallback(() => {
    if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
    setShowControls(false);
  }, []);

  const renderContent = () => {
    if (items && items.length > 0) {
      return items.map((item, index) => (
        <div
          key={item.id ?? index}
          className="min-w-0 shrink-0 grow-0 basis-full"
        >
          {renderItem ? (
            renderItem(item, index)
          ) : (
            <div
              className="relative h-[360px] w-full bg-cover bg-center bg-no-repeat md:h-[480px]"
              style={{ backgroundImage: `url(${item.background})` }}
            />
          )}
        </div>
      ));
    }

    if (images && images.length > 0) {
      return images.map((src, idx) => (
        <div key={idx} className="min-w-0 shrink-0 grow-0 basis-full">
          <div className="relative h-[360px] w-full md:h-[480px]">
            <Image
              alt={`slide-${idx + 1}`}
              src={src}
              fill
              className="object-cover"
            />
          </div>
        </div>
      ));
    }

    return React.Children.map(children, (child, idx) => (
      <div key={idx} className="min-w-0 shrink-0 grow-0 basis-full">
        {child}
      </div>
    ));
  };

  return (
    <div
      ref={containerRef}
      className={"relative select-none " + (className || "")}
      onMouseMove={handleMouseMove}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      <div
        ref={emblaRef}
        className="overflow-hidden"
        aria-roledescription="carousel"
      >
        <div className="flex">{renderContent()}</div>
      </div>

      {showArrows && (
        <button
          type="button"
          onClick={scrollPrev}
          aria-label="上一张"
          className={
            "absolute left-6 top-1/2 z-10 flex size-20 -translate-y-1/2 items-center justify-center rounded-full bg-black/60 text-white shadow transition-opacity sm:left-[12%] sm:top-[40%] " +
            (showControls ? "opacity-100" : "pointer-events-none opacity-0")
          }
          style={{
            transform: `scale(${scale})`,
            transformOrigin: "left center",
          }}
        >
          <ChevronLeftIcon className="size-15" />
        </button>
      )}

      {showArrows && (
        <button
          type="button"
          onClick={scrollNext}
          aria-label="下一张"
          className={
            "absolute right-6 top-1/2 z-10 flex size-20 -translate-y-1/2 items-center justify-center rounded-full bg-black/60 text-white shadow transition-opacity sm:right-[12%] sm:top-[40%] " +
            (showControls ? "opacity-100" : "pointer-events-none opacity-0")
          }
          style={{
            transform: `scale(${scale})`,
            transformOrigin: "right center",
          }}
        >
          <ChevronRightIcon className="size-15" />
        </button>
      )}

      {showDots && (
        <div
          className="pointer-events-none absolute bottom-9 left-1/2 z-10 flex -translate-x-1/2 transform-gpu gap-2 transition-transform"
          style={{
            transform: `translateX(-50%) scale(${scale})`,
            transformOrigin: "center bottom",
          }}
        >
          {Array.from({ length: count }).map((_, idx) => (
            <button
              key={`dot-${idx}`}
              onClick={() => emblaApi?.scrollTo(idx)}
              aria-label={`跳转到第${idx + 1}张`}
              aria-current={current === idx}
              className={
                "pointer-events-auto h-2 w-[160px] rounded-[8px] bg-black/60 transition-colors " +
                (current === idx ? "bg-white" : "")
              }
            />
          ))}
        </div>
      )}
    </div>
  );
}
