"use client";

import { useEffect, useRef, useState } from "react";
import useOnScreen from "src/hooks/use-on-screen";

import styles from "./magic.module.css";

interface MagicWordsProps {
  text: string;
  className?: string;
  delay?: number;
  totalDelay?: number;
  fromColor?: string;
  endColor?: string;
  middleColor?: string;
  displayType?: "none" | "linear" | "block" | "triple";
  fontFamily?: string;
  fontSize?: number;
  unit?: "px" | "em" | "rem";
  lineHeight?: number;
  marginX?: string;
  showOnce?: boolean;
}

function hexToRGB(hex: string) {
  const cleanedHex = hex.replace(/^#/, "");
  const r = parseInt(cleanedHex.slice(0, 2), 16);
  const g = parseInt(cleanedHex.slice(2, 4), 16);
  const b = parseInt(cleanedHex.slice(4, 6), 16);
  return { r, g, b };
}

export default function MagicWords({
  text,
  className,
  delay = 0.02,
  totalDelay = 0,
  fromColor = "#55AAE0",
  endColor = "#EC655C",
  middleColor = "#D1FBC2",
  displayType = "none",
  fontFamily = "Poppins",
  fontSize = 48,
  unit = "px",
  lineHeight,
  marginX = "0",
  showOnce = false,
}: MagicWordsProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [isVisible] = useOnScreen(ref);
  const [isShowOnce, setIsShowOnce] = useState(false);
  const clsN = className || "w-full flex justify-center items-center font-bold";
  const length = text.length;
  const { r: fromR, g: fromG, b: fromB } = hexToRGB(fromColor);
  const { r: endR, g: endG, b: endB } = hexToRGB(endColor);
  const { r: middleR, g: middleG, b: middleB } = hexToRGB(middleColor);

  // 计算三色渐变的颜色分布
  const getTripleGradientColor = (index: number) => {
    const progress = index / (length - 1);
    let r, g, b;

    if (progress <= 0.5) {
      // 前半段：从fromColor到middleColor
      const localProgress = progress * 2;
      r = Math.round(fromR + (middleR - fromR) * localProgress);
      g = Math.round(fromG + (middleG - fromG) * localProgress);
      b = Math.round(fromB + (middleB - fromB) * localProgress);
    } else {
      // 后半段：从middleColor到endColor
      const localProgress = (progress - 0.5) * 2;
      r = Math.round(middleR + (endR - middleR) * localProgress);
      g = Math.round(middleG + (endG - middleG) * localProgress);
      b = Math.round(middleB + (endB - middleB) * localProgress);
    }

    return `rgb(${r}, ${g}, ${b})`;
  };

  // 保持原有的两色渐变计算逻辑
  const rDiff = Math.floor((endR - fromR) / length);
  const gDiff = Math.floor((endG - fromG) / length);
  const bDiff = Math.floor((endB - fromB) / length);
  const divStyle = lineHeight
    ? { fontSize: fontSize + unit, lineHeight: lineHeight + unit }
    : { fontSize: fontSize + unit, height: fontSize * 1.5 + unit };

  // 解析 marginX 参数
  const parseMarginX = () => {
    if (marginX.includes(",")) {
      const margins = marginX.split(",").map((m) => m.trim());
      // 只有数量完全一致时才使用分别的值，否则全部为 0
      if (margins.length === length) {
        return margins.map((margin) => {
          if (margin.includes("_")) {
            const [left, right] = margin.split("_");
            return { left: left.trim(), right: right.trim() };
          } else {
            return { left: margin, right: margin };
          }
        });
      } else {
        return Array(length).fill({ left: "0", right: "0" });
      }
    } else {
      // 单一值，所有字符使用相同的值
      if (marginX.includes("_")) {
        const [left, right] = marginX.split("_");
        return Array(length).fill({ left: left.trim(), right: right.trim() });
      } else {
        return Array(length).fill({ left: marginX, right: marginX });
      }
    }
  };

  const marginValues = parseMarginX();

  useEffect(() => {
    if (isVisible) {
      setIsShowOnce(true);
    }
  }, [isVisible]);

  return (
    <div className={clsN} ref={ref} style={divStyle}>
      {text.split("").map((char, index) => {
        const fromSpanColor = `rgb(${rDiff * index + 85},${gDiff * index + 170},${bDiff * index + 224})`;
        const endSpanColor = `rgb(${rDiff * (index + 1) + 85},${gDiff * (index + 1) + 170},${bDiff * (index + 1) + 224})`;
        const linearColor = `linear-gradient(to right, ${fromSpanColor}, ${endSpanColor})`;
        let spanStyle;

        switch (displayType) {
          case "linear":
            spanStyle = {
              fontFamily,
              backgroundImage: linearColor,
              WebkitBackgroundClip: "text",
              backgroundClip: "text",
              WebkitTextFillColor: "transparent",
              color: "transparent",
            };
            break;
          case "triple":
            {
              const tripleColor = getTripleGradientColor(index);
              spanStyle = {
                color: tripleColor,
                fontFamily,
              };
              break;
            }
          case "block":
            spanStyle = {
              color: fromSpanColor,
              fontFamily,
            };
            break;
          default:
            spanStyle = {
              color: fromColor,
              fontFamily,
            };
            break;
        }
        let fadeInClass = "";
        if (!showOnce) {
          fadeInClass = isVisible ? styles.customFadeInUp : "";
        } else if (isShowOnce) {
          fadeInClass = styles.customFadeInUp;
        }
        return (
          <div
            className={`${fadeInClass} opacity-0 ${char === " " ? "whitespace-pre" : ""} shrink`}
            key={`${index + 1}`}
            style={{ animationDelay: `${totalDelay + index * delay}s` }}
          >
            <div
              style={{
                ...spanStyle,
                marginLeft: marginValues[index].left + unit,
                marginRight: marginValues[index].right + unit,
              }}
            >
              {char}
            </div>
          </div>
        );
      })}
    </div>
  );
}
