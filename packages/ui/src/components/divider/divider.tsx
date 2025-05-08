import { forwardRef } from "react";

import { cn } from "../../helpers";

import type { ComponentColor, IComponentBaseProps } from "../types";
import type { HTMLAttributes, ReactElement } from "react";

export type DividerProps = Omit<HTMLAttributes<HTMLDivElement>, "color"> &
  IComponentBaseProps & {
    vertical?: boolean;
    horizontal?: boolean;
    responsive?: boolean;
    start?: boolean;
    end?: boolean;
    color?: Exclude<ComponentColor, "ghost">;
  };

const Divider = forwardRef<HTMLDivElement, DividerProps>(
  (
    {
      children,
      vertical,
      horizontal,
      responsive,
      color,
      start,
      end,
      dataTheme,
      className,
      ...props
    },
    ref,
  ): ReactElement => {
    const classes = cn("ui-divider", className, {
      "ui-divider-vertical": vertical,
      "ui-divider-horizontal": horizontal,
      "lg:ui-divider-horizontal": responsive,
      "ui-divider-neutral": color === "neutral",
      "ui-divider-primary": color === "primary",
      "ui-divider-secondary": color === "secondary",
      "ui-divider-accent": color === "accent",
      "ui-divider-warning": color === "warning",
      "ui-divider-info": color === "info",
      "ui-divider-success": color === "success",
      "ui-divider-error": color === "error",
      "ui-divider-start": start,
      "ui-divider-end": end,
    });

    return (
      <div
        role="separator"
        {...props}
        className={classes}
        data-theme={dataTheme}
        ref={ref}
      >
        {children}
      </div>
    );
  },
);

Divider.displayName = "Divider";

export default Divider;
