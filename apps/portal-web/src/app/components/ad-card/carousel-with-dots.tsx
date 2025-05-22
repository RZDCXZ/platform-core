"use client";

import React from "react";

import {
  Carousel,
  type CarouselApi,
  type CarouselProps,
} from "@/components/ui/carousel";
import { cn } from "@/lib/utils";

interface CarouselWithDotsProps
  extends Omit<React.ComponentProps<"div"> & CarouselProps, "children"> {
  children: React.ReactNode;
  dotsClassName?: string;
  className?: string;
}

export function CarouselWithDots({
  children,
  dotsClassName,
  className,
  ...props
}: CarouselWithDotsProps) {
  const [api, setApi] = React.useState<CarouselApi | null>(null);
  const [current, setCurrent] = React.useState(0);
  const [count, setCount] = React.useState(0);

  React.useEffect(() => {
    if (!api) return;

    const update = () => {
      const currentIndex = api.selectedScrollSnap();
      const totalSlides = api.scrollSnapList().length;

      setCurrent(currentIndex);
      setCount(totalSlides);
    };

    update();
    api.on("select", update);
    api.on("reInit", update);

    return () => {
      api.off("select", update);
      api.off("reInit", update);
    };
  }, [api]);

  return (
    <Carousel setApi={setApi} {...props} className={cn("", className)}>
      {children}
      <div
        className={cn(
          "absolute bottom-2 left-1/2 flex -translate-x-1/2 gap-1",
          dotsClassName,
        )}
      >
        {Array.from({ length: count }).map((_, idx) => (
          <button
            key={`dot-${idx + 1}`}
            className={cn(
              "h-[3px] w-[10px] rounded-full bg-white",
              current === idx && "w-[30px]",
            )}
            onClick={() => api?.scrollTo(idx)}
            aria-label={`跳转到第${idx + 1}张`}
          />
        ))}
      </div>
    </Carousel>
  );
}
