import type { LiHTMLAttributes } from "react";
import { forwardRef } from "react";

import { cn } from "../../helpers";
import type { IComponentBaseProps } from "../types";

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
