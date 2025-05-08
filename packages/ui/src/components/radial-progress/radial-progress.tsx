import { forwardRef } from "react";

import { cn } from "../../helpers";

import type { ComponentColor, IComponentBaseProps } from "../types";
import type { HTMLAttributes, ReactElement } from "react";

export type RadialProgressProps = HTMLAttributes<HTMLDivElement> &
  IComponentBaseProps & {
    value: number;
    size?: string;
    thickness?: string;
    color?: ComponentColor;
  };

const RadialProgress = forwardRef<HTMLDivElement, RadialProgressProps>(
  (
    {
      value,
      size = "4rem",
      thickness = "4px",
      color,
      dataTheme,
      className,
      children,
      ...props
    },
    ref,
  ): ReactElement => {
    const classes = cn("ui-radial-progress", className, {
      "ui-text-primary": color === "primary",
      "ui-text-secondary": color === "secondary",
      "ui-text-accent": color === "accent",
      "ui-text-info": color === "info",
      "ui-text-success": color === "success",
      "ui-text-warning": color === "warning",
      "ui-text-error": color === "error",
    });

    const displayedValue = Math.min(100, Math.max(0, value));
    const progressStyle: Record<string, string | number> = {
      "--value": displayedValue,
      "--size": size,
      "--thickness": thickness,
    };

    return (
      <div
        aria-valuemax={100}
        aria-valuemin={0}
        aria-valuenow={displayedValue}
        role="progressbar"
        {...props}
        className={classes}
        data-theme={dataTheme}
        ref={ref}
        style={progressStyle}
      >
        {children}
      </div>
    );
  },
);

RadialProgress.displayName = "RadialProgress";

export default RadialProgress;
