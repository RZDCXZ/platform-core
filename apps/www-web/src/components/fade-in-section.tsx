"use client";

import React, { useEffect, useRef, useState } from "react";

import type { ScrollDirection } from "src/hooks/use-on-screen";
import useOnScreen from "src/hooks/use-on-screen";

interface FadeInSectionProps {
  children: React.ReactNode;
  className?: string;
  triggerOnScrollDirection?: ScrollDirection;
  delay?: number; // 新增的 delay 属性
}

function FadeInSection({
  children,
  className,
  triggerOnScrollDirection = "down",
  delay = 0,
}: FadeInSectionProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [isVisible, scrollDirection] = useOnScreen(ref);
  const [shouldAnimate, setShouldAnimate] = useState(false);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    if (isVisible && triggerOnScrollDirection === scrollDirection) {
      timer = setTimeout(() => {
        setShouldAnimate(true);
      }, delay); // 延迟动画
    }
    return () => {
      clearTimeout(timer);
    }; // 清除定时器
  }, [isVisible, scrollDirection, triggerOnScrollDirection, delay]);

  return (
    <div
      className={`${shouldAnimate ? "animate__animated animate__fadeInUp" : " opacity-0"} ${className || ""}`}
      ref={ref}
    >
      {children}
    </div>
  );
}

export default FadeInSection;
