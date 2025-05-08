import { forwardRef } from "react";

import { cn } from "../../helpers";

import type { IComponentBaseProps } from "../types";
import type { HTMLAttributes, ReactNode } from "react";

export type MenuDropdownProps = HTMLAttributes<HTMLSpanElement> &
  IComponentBaseProps & {
    label: ReactNode;
    open?: boolean;
  };

const MenuDropdown = forwardRef<HTMLSpanElement, MenuDropdownProps>(
  ({ className, label, open, children, ...props }, ref) => {
    const classes = cn("ui-menu-dropdown-toggle", className, {
      "ui-menu-dropdown-show": open,
    });

    return (
      <>
        <span {...props} className={classes} ref={ref}>
          {label}
        </span>
        <ul
          className={cn("ui-menu-dropdown", { "ui-menu-dropdown-show": open })}
        >
          {children}
        </ul>
      </>
    );
  },
);

MenuDropdown.displayName = "MenuDropdown";

export default MenuDropdown;
