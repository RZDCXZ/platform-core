import { forwardRef } from "react";

import { cn } from "../../helpers";

import type { ComponentSize, IComponentBaseProps } from "../types";
import type { HTMLAttributes, ReactElement } from "react";

export type KbdProps = HTMLAttributes<HTMLElement> &
  IComponentBaseProps & {
    size?: ComponentSize;
  };

const Kbd = forwardRef<HTMLElement, KbdProps>(
  (
    { children, size = "md", dataTheme, className, ...props },
    ref,
  ): ReactElement => {
    const classes = cn("ui-kbd", className, {
      "ui-kbd-lg": size === "lg",
      "ui-kbd-md": size === "md",
      "ui-kbd-sm": size === "sm",
      "ui-kbd-xs": size === "xs",
    });

    return (
      <kbd {...props} className={classes} data-theme={dataTheme} ref={ref}>
        {children}
      </kbd>
    );
  },
);

Kbd.displayName = "Kbd";

export default Kbd;
