import type { HTMLAttributes, ReactNode } from "react";
import { forwardRef } from "react";

import { cn } from "../../helpers";

import Loading from "./loading";

export interface LoadingOverlayProps extends HTMLAttributes<HTMLDivElement> {
  isLoading: boolean; // 是否显示 loading
  overlayText?: string; // 可选的覆盖文本
  children?: ReactNode; // 内容
  size?: "xs" | "sm" | "md" | "lg"; // Loading 大小
  color?:
    | "primary"
    | "secondary"
    | "accent"
    | "info"
    | "success"
    | "warning"
    | "error"
    | "ghost"; // Loading 颜色
  variant?: "spinner" | "dots" | "ring" | "ball" | "bars" | "infinity"; // Loading 样式
  overlayClassName?: string; // overlay 样式
}

const LoadingOverlay = forwardRef<HTMLDivElement, LoadingOverlayProps>(
  (
    {
      isLoading,
      overlayText,
      children,
      size = "md",
      color = "primary",
      variant = "spinner",
      className,
      style,
      overlayClassName,
      ...props
    },
    ref,
  ) => {
    return (
      <div
        {...props}
        className={cn("ui-relative", className)}
        ref={ref}
        style={style}
      >
        {children}
        {isLoading ? (
          <div
            className={cn(
              "ui-absolute ui-inset-0 ui-z-10 ui-flex ui-flex-col ui-items-center ui-justify-center ui-bg-black/50 ui-text-white",
              overlayClassName,
            )}
            data-overlay
          >
            <Loading color={color} size={size} variant={variant} />
            {overlayText ? (
              <div className="ui-mt-2 ui-text-sm ui-text-primary">
                {overlayText}
              </div>
            ) : null}
          </div>
        ) : null}
      </div>
    );
  },
);

LoadingOverlay.displayName = "LoadingOverlay";

export default LoadingOverlay;
