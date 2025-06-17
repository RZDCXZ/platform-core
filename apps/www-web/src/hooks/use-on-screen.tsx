import { useEffect, useRef, useState } from "react";

import type { RefObject } from "react";

export type ScrollDirection = "up" | "down";

const useOnScreen = (
  ref: RefObject<Element | null>,
): [boolean, "up" | "down"] => {
  const [isIntersecting, setIsIntersecting] = useState(false);
  const [scrollDirection, setScrollDirection] =
    useState<ScrollDirection>("down");
  const prevScrollY = useRef(0);

  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      if (currentScrollY > prevScrollY.current) {
        setScrollDirection("down");
      } else {
        setScrollDirection("up");
      }
      prevScrollY.current = currentScrollY;
    };

    window.addEventListener("scroll", handleScroll);

    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsIntersecting(entry.isIntersecting);
      },
      {
        threshold: 0.1, // 当至少 10% 的元素进入视口时触发
      },
    );

    if (ref.current) {
      observer.observe(ref.current);
    }

    return () => {
      window.removeEventListener("scroll", handleScroll);
      if (ref.current) {
        // eslint-disable-next-line react-hooks/exhaustive-deps -- 历史遗留问题
        observer.unobserve(ref.current);
      }
    };
  }, [ref]);

  return [isIntersecting, scrollDirection];
};

export default useOnScreen;
