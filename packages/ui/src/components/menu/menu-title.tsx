import { forwardRef } from "react";

import { cn } from "../../helpers";

import type { IComponentBaseProps } from "../types";
import type { LiHTMLAttributes } from "react";

export type MenuTitleProps = LiHTMLAttributes<HTMLLIElement> &
  IComponentBaseProps;

const MenuTitle = forwardRef<HTMLLIElement, MenuTitleProps>(
  ({ className, ...props }, ref) => {
    const classes = cn("ui-menu-title", className);

    return <li {...props} className={classes} ref={ref} />;
  },
);

MenuTitle.displayName = "MenuTitle";

export default MenuTitle;
