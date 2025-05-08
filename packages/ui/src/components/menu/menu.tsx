import { forwardRef } from "react";

import { cn } from "../../helpers";

import type { ComponentSize, IComponentBaseProps } from "../types";
import type { HTMLAttributes } from "react";

export type MenuProps = HTMLAttributes<HTMLUListElement> &
  IComponentBaseProps & {
    vertical?: boolean; // Vertical menu (default)
    horizontal?: boolean; // Horizontal menu
    responsive?: boolean;
    size?: ComponentSize;
  };

const Menu = forwardRef<HTMLUListElement, MenuProps>(
  (
    { responsive, horizontal, vertical, dataTheme, className, size, ...props },
    ref,
  ) => {
    const classes = cn("ui-menu", className, {
      "ui-menu-vertical lg:ui-menu-horizontal": responsive,
      "ui-menu-lg": size === "lg",
      "ui-menu-md": size === "md",
      "ui-menu-sm": size === "sm",
      "ui-menu-xs": size === "xs",
      "ui-menu-vertical": vertical,
      "ui-menu-horizontal": horizontal,
    });

    return (
      <ul className={classes} data-theme={dataTheme} {...props} ref={ref} />
    );
  },
);

Menu.displayName = "Menu";

export default Menu;
