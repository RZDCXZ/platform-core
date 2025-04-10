import type { HTMLAttributes } from "react";

import { cn } from "../../helpers";
import type { IComponentBaseProps } from "../types";

export type DropdownMenuProps = HTMLAttributes<HTMLUListElement> &
  IComponentBaseProps;

function DropdownMenu({ dataTheme, className, ...props }: DropdownMenuProps) {
  const classes = cn(
    "ui-dropdown-content ui-menu ui-p-2 ui-shadow ui-bg-base-100 ui-rounded-box",
    className,
  );

  return (
    <ul
      {...props}
      className={classes}
      data-theme={dataTheme}
      role="menu"
      tabIndex={0}
    />
  );
}

export default DropdownMenu;
