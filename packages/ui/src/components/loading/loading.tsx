import { forwardRef } from "react";

import { cn } from "../../helpers";

import type {
  ComponentColor,
  ComponentSize,
  IComponentBaseProps,
} from "../types";
import type { HTMLAttributes, ReactElement } from "react";

export type LoadingProps = HTMLAttributes<HTMLSpanElement> &
  IComponentBaseProps & {
    size?: ComponentSize;
    color?: ComponentColor;
    variant?: "spinner" | "dots" | "ring" | "ball" | "bars" | "infinity";
  };

const Loading = forwardRef<HTMLSpanElement, LoadingProps>(
  (
    { size, variant = "spinner", color, dataTheme, className, style, ...props },
    ref,
  ): ReactElement => {
    const classes = cn("ui-loading", className, {
      "ui-loading-lg": size === "lg",
      "ui-loading-md": size === "md",
      "ui-loading-sm": size === "sm",
      "ui-loading-xs": size === "xs",
      "ui-loading-spinner": variant === "spinner",
      "ui-loading-dots": variant === "dots",
      "ui-loading-ring": variant === "ring",
      "ui-loading-ball": variant === "ball",
      "ui-loading-bars": variant === "bars",
      "ui-loading-infinity": variant === "infinity",
      "ui-text-primary": color === "primary",
      "ui-text-secondary": color === "secondary",
      "ui-text-accent": color === "accent",
      "ui-text-info": color === "info",
      "ui-text-success": color === "success",
      "ui-text-warning": color === "warning",
      "ui-text-error": color === "error",
      "ui-text-ghost": color === "ghost",
    });

    return (
      <span
        {...props}
        className={classes}
        data-theme={dataTheme}
        ref={ref}
        style={style}
      />
    );
  },
);

Loading.displayName = "Loading";

export default Loading;
