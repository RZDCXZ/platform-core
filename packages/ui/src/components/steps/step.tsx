import { forwardRef } from "react";

import { cn } from "../../helpers";

import type { ComponentColor, IComponentBaseProps } from "../types";
import type { LiHTMLAttributes, ReactElement } from "react";

export type StepProps = Omit<
  LiHTMLAttributes<HTMLLIElement>,
  "value" | "color"
> &
  IComponentBaseProps & {
    value?: string;
    color?: "neutral" | ComponentColor;
  };

const Step = forwardRef<HTMLLIElement, StepProps>(
  (
    { children, value, color, dataTheme, className, ...props },
    ref,
  ): ReactElement => {
    const classes = cn("ui-step", className, {
      "ui-step-primary": color === "primary",
      "ui-step-secondary": color === "secondary",
      "ui-step-accent": color === "accent",
      "ui-step-info": color === "info",
      "ui-step-success": color === "success",
      "ui-step-warning": color === "warning",
      "ui-step-error": color === "error",
    });

    return (
      <li
        aria-label="Step"
        {...props}
        className={classes}
        data-content={value}
        data-theme={dataTheme}
        ref={ref}
      >
        {children}
      </li>
    );
  },
);

Step.displayName = "Step";

export default Step;
