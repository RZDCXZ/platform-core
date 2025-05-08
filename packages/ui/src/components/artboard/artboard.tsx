import { forwardRef } from "react";

import { cn } from "../../helpers";

import type { IComponentBaseProps } from "../types";
import type { HTMLAttributes, ReactElement } from "react";

export type ArtboardProps = HTMLAttributes<HTMLDivElement> &
  IComponentBaseProps & {
    demo?: boolean;
    size?: 1 | 2 | 3 | 4 | 5 | 6;
    horizontal?: boolean;
  };

const Artboard = forwardRef<HTMLDivElement, ArtboardProps>(
  (
    { children, demo = true, size, horizontal, dataTheme, className, ...props },
    ref,
  ): ReactElement => {
    const classes = cn("ui-artboard", className, {
      "ui-artboard-demo": demo,
      "ui-phone-1": size === 1,
      "ui-phone-2": size === 2,
      "ui-phone-3": size === 3,
      "ui-phone-4": size === 4,
      "ui-phone-5": size === 5,
      "ui-phone-6": size === 6,
      "ui-horizontal": horizontal,
    });

    return (
      <div
        aria-label="Artboard"
        {...props}
        className={classes}
        data-theme={dataTheme}
        ref={ref}
      >
        {children}
      </div>
    );
  },
);

Artboard.displayName = "Artboard";

export default Artboard;
