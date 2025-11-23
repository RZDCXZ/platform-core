/**
 * 文件缩略图工具函数
 */

import { NAME_LINES_MAP } from "@/components/file-viewer/constants/thumbnail";
import type { ButtonsLayoutConfig } from "@/components/file-viewer/types/thumbnail";
import { cn } from "@/lib/utils";

/**
 * 获取文件名行数限制类名
 */
export const getNameLimitClass = (nameLines: number = 2): string => {
  if (nameLines in NAME_LINES_MAP) {
    return NAME_LINES_MAP[nameLines as keyof typeof NAME_LINES_MAP];
  }
  return "";
};

/**
 * 获取对象适应模式的类名
 */
export const getObjectFitClass = (objectFit: string = "cover"): string => {
  switch (objectFit) {
    case "contain":
      return "object-contain";
    case "cover":
      return "object-cover";
    case "fill":
      return "object-fill";
    case "none":
      return "object-none";
    case "scale-down":
      return "object-scale-down";
    default:
      return "object-cover";
  }
};

/**
 * 获取按钮布局类名
 */
export const getButtonsLayoutClass = (
  buttonsLayout: ButtonsLayoutConfig = { layout: "horizontal" },
  buttonsCount: number = 0,
): string => {
  return cn(
    "flex gap-2 items-center",
    buttonsLayout.layout === "vertical"
      ? "flex-col"
      : buttonsLayout.layout === "grid" && buttonsCount > 2
        ? "grid grid-cols-2 gap-1"
        : "flex-row",
    buttonsLayout.className,
  );
};
