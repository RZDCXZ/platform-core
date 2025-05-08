import { forwardRef } from "react";

import { cn } from "../../helpers";

import type { ComponentColor, IComponentBaseProps } from "../types";
import type { ProgressHTMLAttributes, ReactElement } from "react";

export type ProgressProps = Omit<
  ProgressHTMLAttributes<HTMLProgressElement>,
  "color"
> &
  IComponentBaseProps & {
    color?: ComponentColor;
  };

const Progress = forwardRef<HTMLProgressElement, ProgressProps>(
  ({ color, dataTheme, className, ...props }, ref): ReactElement => {
    const classes = cn("ui-progress", className, {
      "ui-progress-accent": color === "accent",
      "ui-progress-error": color === "error",
      "ui-progress-ghost": color === "ghost",
      "ui-progress-info": color === "info",
      "ui-progress-primary": color === "primary",
      "ui-progress-secondary": color === "secondary",
      "ui-progress-success": color === "success",
      "ui-progress-warning": color === "warning",
    });

    return (
      <progress
        {...props}
        className={classes}
        data-theme={dataTheme}
        ref={ref}
      />
    );
  },
);

Progress.displayName = "Progress";

export default Progress;
