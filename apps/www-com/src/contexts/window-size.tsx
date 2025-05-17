"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { useWindowSize } from "react-use";
import { DESKTOP_MAX_WIDTH, MOBILE_MAX_WIDTH } from "src/config";

export interface WindowSizeProviderProps {
  children: ReactNode;
}
interface WindowSizeProviderStore {
  width?: number;
  height?: number;
  scale?: number;
}

// 创建一个 Context 来存储窗口大小信息
const WindowSizeContext = createContext<WindowSizeProviderStore>({});

export const useWindowSizeContext = () => {
  const context = useContext(WindowSizeContext);

  // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition -- context is a context
  if (!context) {
    throw new Error("context must be use within SubscribeStoreContext");
  }
  return context;
};

// 窗口大小 Provider 组件
export function WindowSizeProvider({ children }: WindowSizeProviderProps) {
  const { width, height } = useWindowSize();
  const [scale, setScale] = useState(1);

  function customFontSize(fontSize: number) {
    const elements = document.getElementsByClassName(
      "custom-em",
    ) as HTMLCollectionOf<HTMLElement>;
    Array.from(elements).forEach((element) => {
      element.style.fontSize = `${fontSize}px`;
    });
  }

  function handleSize() {
    const baseFontSize = 20; // 默认字体大小
    let fontSize = baseFontSize; // 默认字体大小

    if (width <= MOBILE_MAX_WIDTH) {
      const baseWidth = 430; // 设计稿基准宽度
      const minFontSize = 14; // 最大字体大小

      fontSize = Math.max(
        minFontSize,
        Math.floor((width / baseWidth) * baseFontSize),
      ); // 计算字体大小
      customFontSize(fontSize);

      if (
        document.getElementById("product-page") ||
        document.getElementById("about-page") ||
        document.getElementById("application-page") ||
        document.getElementById("contact-us-page")
      ) {
        setScale(parseFloat((width / MOBILE_MAX_WIDTH).toFixed(2)));
      } else if (document.getElementById("terms-service-page")) {
        const metaViewport = document.querySelector('meta[name="viewport"]');
        if (metaViewport) {
          metaViewport.setAttribute(
            "content",
            "width=device-width, initial-scale=0.5, maximum-scale=0.5, user-scalable=no",
          );
        }
      }
    } else {
      const baseWidth = 1280; // 设计稿基准宽度
      const maxFontSize = 30; // 最大字体大小

      if (width < DESKTOP_MAX_WIDTH) {
        setScale(parseFloat((width / DESKTOP_MAX_WIDTH).toFixed(2)));
      } else {
        setScale(1);
      }

      fontSize = Math.min(
        maxFontSize,
        Math.floor((width / baseWidth) * baseFontSize),
      ); // 计算字体大小
      customFontSize(fontSize);
    }
  }
  useEffect(() => {
    handleSize();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- dependencies
  }, [width]);

  return (
    <WindowSizeContext.Provider
      value={{
        width,
        height,
        scale,
      }}
    >
      {children}
    </WindowSizeContext.Provider>
  );
}
