import { forwardRef } from "react";

import { cn } from "../../helpers";

import type {
  ComponentBrandColors,
  ComponentStatus,
  IComponentBaseProps,
} from "../types";
import type { ButtonHTMLAttributes, ReactElement } from "react";

export type BottomNavigationItemProps =
  ButtonHTMLAttributes<HTMLButtonElement> &
    IComponentBaseProps & {
      color?: ComponentBrandColors | ComponentStatus;
      active?: boolean;
    };

const BottomNavigationItem = forwardRef<
  HTMLButtonElement,
  BottomNavigationItemProps
>(
  (
    { children, className, color, dataTheme, active, disabled, ...props },
    ref,
  ): ReactElement => {
    const classes = cn(className, {
      "ui-text-neutral": color === "neutral",
      "ui-text-primary": color === "primary",
      "ui-text-secondary": color === "secondary",
      "ui-text-accent": color === "accent",
      "ui-text-info": color === "info",
      "ui-text-success": color === "success",
      "ui-text-warning": color === "warning",
      "ui-text-error": color === "error",
      "ui-active": active,
      "ui-disabled": disabled,
    });
    return (
      <button {...props} className={classes} data-theme={dataTheme} ref={ref}>
        {children}
      </button>
    );
  },
);

BottomNavigationItem.displayName = "BottomNavigationItem";

export default BottomNavigationItem;
