/**
 * 悬停按钮组件
 */

import React from "react";

import type { CustomButtonConfig } from "@/components/file-viewer/types/thumbnail";
import { getButtonsLayoutClass } from "@/components/file-viewer/utils/thumbnail";
import { cn } from "@/lib/utils";

interface HoverButtonsProps {
  buttons: CustomButtonConfig[];
  buttonsLayout?: "horizontal" | "vertical" | "grid";
}

export const HoverButtons: React.FC<HoverButtonsProps> = ({
  buttons,
  buttonsLayout = "horizontal",
}) => {
  if (buttons.length === 0) return null;

  return (
    <div className="absolute inset-0 flex items-center justify-center bg-black/50 opacity-0 transition-opacity duration-200 group-hover:opacity-100">
      <div className={getButtonsLayoutClass(buttonsLayout, buttons.length)}>
        {buttons.map((button: CustomButtonConfig) => {
          const IconComponent = button.icon;
          return (
            <button
              key={button.key}
              type="button"
              className={cn(
                "flex cursor-pointer items-center justify-center p-0 transition-colors duration-200",
                button.className,
              )}
              onClick={button.onClick}
              title={button.title}
            >
              <IconComponent className="h-4 w-4 text-white transition-transform duration-200 hover:scale-110" />
            </button>
          );
        })}
      </div>
    </div>
  );
};
