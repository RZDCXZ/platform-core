import { forwardRef } from "react";

import { cn } from "../../helpers";

import type { IComponentBaseProps } from "../types";
import type { LiHTMLAttributes } from "react";

export type MenuItemProps = LiHTMLAttributes<HTMLLIElement> &
  IComponentBaseProps & {
    disabled?: boolean;
  };

const MenuItem = forwardRef<HTMLLIElement, MenuItemProps>(
  ({ className, disabled, ...props }, ref) => {
    const classes = cn("ui-menu-item ui-whitespace-nowrap", className, {
      "ui-disabled": disabled,
    });

    return <li className={classes} {...props} ref={ref} />;
  },
);

MenuItem.displayName = "MenuItem";

export default MenuItem;
