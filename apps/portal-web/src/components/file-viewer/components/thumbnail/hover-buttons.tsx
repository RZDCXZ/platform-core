/**
 * 悬停按钮组件
 */

import React from "react";

import type { ButtonsLayoutConfig, CustomButtonConfig } from "@/components/file-viewer/types/thumbnail";
import {
  getButtonsLayoutClass,
} from "@/components/file-viewer/utils/thumbnail";
import { cn } from "@/lib/utils";

interface HoverButtonsProps {
  buttons: CustomButtonConfig[];
  buttonsLayout?: ButtonsLayoutConfig;
  name?: string;
  showFileName?: "hover" | "container" | "both" | "none";
  buttonContainerClassName?: string;
}

export const HoverButtons: React.FC<HoverButtonsProps> = ({
  buttons,
  buttonsLayout = { layout: "horizontal" },
  name,
  showFileName = "none",
  buttonContainerClassName,
}) => {
  if (buttons.length === 0) return null;

  // 判断是否应该在悬停蒙版上显示文件名
  const shouldShowFileName = (showFileName === "hover" || showFileName === "both") && name;

  return (
    <div
      className={cn(
        "absolute inset-0 flex items-center justify-center bg-black/50 opacity-0 transition-opacity duration-200 group-hover:opacity-100",
        buttonContainerClassName,
      )}
    >
      {/* 顶部标题文本 */}
      {shouldShowFileName && (
        <div className="flex w-full h-9 items-center text-white">
          <h3
            className="truncate text-sm font-semibold"
            title={name}
          >
            {name}
          </h3>
        </div>
      )}
      {/* 按钮区域 */}
      <div className={getButtonsLayoutClass(buttonsLayout, buttons.length)}>
        {buttons.map((button: CustomButtonConfig) => {
          const IconComponent = button.icon;
          return (
            <button
              key={button.key}
              type="button"
              className={cn(
                "flex cursor-pointer items-center justify-center p-0 text-white transition-colors duration-200",
                button.label && "flex-col gap-1",
                button.className,
              )}
              onClick={button.onClick}
              title={button.title}
            >
              <IconComponent className="h-4 w-4 transition-transform duration-200 hover:scale-110" />
              {button.label && (
                <span className="text-xs">{button.label}</span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};
