"use client";

import useEmblaCarousel, { EmblaViewportRefType } from "embla-carousel-react";
import React, { ReactNode, useEffect, useRef, useState } from "react";
import { useDotButton, usePrevNextButtons } from "src/components/carousel";
import { useWindowSizeContext } from "src/contexts";

interface CharacterContextProps {
  children: ReactNode;
}

interface CharacterContextStore {
  scale?: number;
  selectedIndex: number;
  emblaRef?: EmblaViewportRefType;
  handleClickPrev: () => void;
  handleClickNext: () => void;
  handleClickDot: (index: number) => void;
  screenWidth?: number;
  handleInteractive: () => void;
  mouseVisible: boolean;
  scrollProgress: number;
}

const CharacterContext = React.createContext<CharacterContextStore>({
  selectedIndex: 0,
  handleClickPrev: () => {},
  handleClickNext: () => {},
  handleClickDot: (_) => {},
  handleInteractive: () => {},
  mouseVisible: false,
  scrollProgress: 0,
});

export const useCharacterContext = () => {
  const context = React.useContext(CharacterContext);

  if (!context) {
    throw new Error("context must be use within CharacterContext");
  }
  return context;
};

export function CharacterContextProvider({ children }: CharacterContextProps) {
  const { scale, width: screenWidth } = useWindowSizeContext();
  const [selectedIndex, setSelectedIndex] = useState(0);
  const timeRef = useRef<number>(Date.now());

  const [emblaRef, emblaApi] = useEmblaCarousel({
    loop: true,
    align: "center",
    duration: 40,
  });
  const { onPrevButtonClick, onNextButtonClick } = usePrevNextButtons(emblaApi);
  const { onDotButtonClick } = useDotButton(emblaApi);
  const [mouseVisible, setMouseVisible] = useState(false);
  const mouseVisibleTimer = useRef<NodeJS.Timeout>(null);
  const [scrollProgress, setScrollProgress] = useState(0);

  useEffect(() => {
    if (!emblaApi) return;
    emblaApi.on("select", () => {
      setSelectedIndex(emblaApi.selectedScrollSnap());
    });
    emblaApi.on("scroll", (e) => {
      timeRef.current = Date.now();
      const progress = Number(e.scrollProgress().toFixed(3));
      setScrollProgress(progress);
    });
    const interval = setInterval(() => {
      if (timeRef.current && Date.now() - timeRef.current > 10000) {
        handleClickNext();
      }
    }, 100);
    return () => {
      clearInterval(interval);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- ignore next line
  }, [emblaApi]);

  const handleClickPrev = () => {
    onPrevButtonClick();
    timeRef.current = Date.now();
  };
  const handleClickNext = () => {
    onNextButtonClick();
    timeRef.current = Date.now();
  };

  const handleClickDot = (index: number) => {
    onDotButtonClick(index);
    timeRef.current = Date.now();
  };

  const handleInteractive = () => {
    setMouseVisible(true);
    if (mouseVisibleTimer.current) {
      clearTimeout(mouseVisibleTimer.current);
    }
    mouseVisibleTimer.current = setTimeout(() => {
      setMouseVisible(false);
      mouseVisibleTimer.current = null;
    }, 2000);
  };

  return (
    <CharacterContext
      value={{
        scale,
        selectedIndex,

        emblaRef,
        handleClickPrev,
        handleClickNext,
        handleClickDot,
        screenWidth,
        handleInteractive,
        mouseVisible,
        scrollProgress,
      }}
    >
      {children}
    </CharacterContext>
  );
}
