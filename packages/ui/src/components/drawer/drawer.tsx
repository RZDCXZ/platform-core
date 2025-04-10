import type { HTMLAttributes, ReactNode } from "react";

import { cn } from "../../helpers";
import type { IComponentBaseProps } from "../types";

export type DrawerProps = HTMLAttributes<HTMLDivElement> &
  IComponentBaseProps & {
    side: ReactNode;
    open?: boolean;
    end?: boolean;
    toggleClassName?: string;
    contentClassName?: string;
    sideClassName?: string;
    overlayClassName?: string;
    onClickOverlay?: () => void;
  };

function Drawer({
  children,
  side,
  open,
  end,
  dataTheme,
  className,
  toggleClassName,
  contentClassName,
  sideClassName,
  overlayClassName,
  onClickOverlay,
  ...props
}: DrawerProps) {
  const classes = cn("ui-drawer", className, {
    "ui-drawer-end": end,
  });

  return (
    <div
      // aria-expanded={open}
      {...props}
      className={classes}
      data-theme={dataTheme}
    >
      <input
        aria-label="Drawer handler"
        checked={open}
        className={cn("ui-drawer-toggle", toggleClassName)}
        readOnly
        type="checkbox"
      />
      <div className={cn("ui-drawer-content", contentClassName)}>
        {children}
      </div>
      <div className={cn("ui-drawer-side", sideClassName)}>
        {/* eslint-disable-next-line jsx-a11y/label-has-associated-control, jsx-a11y/no-noninteractive-element-interactions -- 模板遗留问题，暂时忽略 */}
        <label
          className={cn("ui-drawer-overlay", overlayClassName)}
          onClick={onClickOverlay}
        />
        {side}
      </div>
    </div>
  );
}

export default Drawer;
