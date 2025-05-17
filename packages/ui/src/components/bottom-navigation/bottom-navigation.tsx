import { forwardRef } from "react";

import { cn } from "../../helpers";

import type { ComponentSize, IComponentBaseProps } from "../types";
import type { HTMLAttributes, ReactElement } from "react";

export type BottomNavigationProps = HTMLAttributes<HTMLDivElement> &
  IComponentBaseProps & {
    size?: ComponentSize;
  };

const BottomNavigation = forwardRef<HTMLDivElement, BottomNavigationProps>(
  ({ size, dataTheme, className, children, ...props }, ref): ReactElement => {
    const classes = cn(
      "ui-btm-nav",
      {
        "ui-btm-nav-lg": size === "lg",
        "ui-btm-nav-md": size === "md",
        "ui-btm-nav-sm": size === "sm",
        "ui-btm-nav-xs": size === "xs",
      },
      className,
    );

    return (
      <div
        {...props}
        className={classes}
        data-theme={dataTheme}
        ref={ref}
        role="navigation"
      >
        {children}
      </div>
    );
  },
);

BottomNavigation.displayName = "BottomNavigation";

export default BottomNavigation;
