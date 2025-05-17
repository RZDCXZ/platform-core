import { forwardRef } from "react";

import { cn } from "../../helpers";

import type {
  ComponentColor,
  ComponentPosition,
  IComponentBaseProps,
} from "../types";
import type { HTMLAttributes, ReactElement } from "react";

export type TooltipProps = Omit<HTMLAttributes<HTMLDivElement>, "color"> &
  IComponentBaseProps & {
    message: string;
    open?: boolean;
    color?: ComponentColor;
    position?: ComponentPosition;
  };

const Tooltip = forwardRef<HTMLDivElement, TooltipProps>(
  (
    {
      message,
      children,
      open,
      color,
      position,
      dataTheme,
      className,
      ...props
    },
    ref,
  ): ReactElement => {
    const classes = cn("ui-tooltip", className, {
      "ui-tooltip-open": open,
      "ui-tooltip-primary": color === "primary",
      "ui-tooltip-secondary": color === "secondary",
      "ui-tooltip-accent": color === "accent",
      "ui-tooltip-info": color === "info",
      "ui-tooltip-success": color === "success",
      "ui-tooltip-warning": color === "warning",
      "ui-tooltip-error": color === "error",
      "ui-tooltip-top": position === "top",
      "ui-tooltip-bottom": position === "bottom",
      "ui-tooltip-left": position === "left",
      "ui-tooltip-right": position === "right",
    });

    return (
      <div
        role="tooltip"
        {...props}
        className={classes}
        data-theme={dataTheme}
        data-tip={message}
        ref={ref}
      >
        {children}
      </div>
    );
  },
);

Tooltip.displayName = "Tooltip";

export default Tooltip;
