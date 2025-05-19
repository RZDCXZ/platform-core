import * as React from "react";

import { cn } from "@/lib/utils";

import { Loading, type LoadingVariant } from "./loading";

export interface LoadingOverlayProps
  extends React.HTMLAttributes<HTMLDivElement> {
  isLoading: boolean;
  overlayText?: string;
  children?: React.ReactNode;
  size?: number;
  color?: string;
  variant?: LoadingVariant;
  overlayClassName?: string;
}

export function LoadingOverlay({
  isLoading,
  overlayText,
  children,
  size = 32,
  color = "#409eff",
  variant = "clip",
  className,
  style,
  overlayClassName,
  ...props
}: LoadingOverlayProps) {
  return (
    <div className={cn("relative", className)} style={style} {...props}>
      {children}
      {isLoading ? (
        <div
          className={cn(
            "absolute inset-0 z-10 flex flex-col items-center justify-center bg-black/50 text-white",
            overlayClassName,
          )}
          data-overlay
        >
          <Loading color={color} size={size} variant={variant} />
          {overlayText ? (
            <div className="text-primary mt-2 text-sm">{overlayText}</div>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
