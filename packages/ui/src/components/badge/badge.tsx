import { forwardRef } from "react";

import { cn } from "../../helpers";

import type {
  ComponentColor,
  ComponentSize,
  IComponentBaseProps,
} from "../types";
import type { HTMLAttributes, ReactElement } from "react";

export type BadgeProps = Omit<HTMLAttributes<HTMLDivElement>, "color"> &
  IComponentBaseProps & {
    variant?: "outline";
    outline?: boolean;
    size?: ComponentSize;
    color?: ComponentColor;
    responsive?: boolean;
  };

const Badge = forwardRef<HTMLDivElement, BadgeProps>(
  (
    {
      children,
      variant,
      outline,
      size,
      color,
      responsive,
      dataTheme,
      className,
      ...props
    },
    ref,
  ): ReactElement => {
    const classes = cn("ui-badge", className, {
      "ui-badge-lg": size === "lg",
      "ui-badge-md": size === "md",
      "ui-badge-sm": size === "sm",
      "ui-badge-xs": size === "xs",
      "ui-badge-outline": variant === "outline" || outline,
      "ui-badge-neutral": color === "neutral",
      "ui-badge-primary": color === "primary",
      "ui-badge-secondary": color === "secondary",
      "ui-badge-accent": color === "accent",
      "ui-badge-ghost": color === "ghost",
      "ui-badge-info": color === "info",
      "ui-badge-success": color === "success",
      "ui-badge-warning": color === "warning",
      "ui-badge-error": color === "error",
      "ui-badge-xs md:ui-badge-sm lg:ui-badge-md xl:ui-badge-lg": responsive,
    });

    return (
      <div
        aria-label="Badge"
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

Badge.displayName = "Badge";

export default Badge;
