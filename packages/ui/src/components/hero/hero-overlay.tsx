import { forwardRef } from "react";

import { cn } from "../../helpers";

import type { IComponentBaseProps } from "../types";
import type { HTMLAttributes, ReactElement } from "react";

export type HeroOverlayProps = HTMLAttributes<HTMLDivElement> &
  IComponentBaseProps;

const HeroOverlay = forwardRef<HTMLDivElement, HeroOverlayProps>(
  ({ dataTheme, className, children, ...props }, ref): ReactElement => {
    const classes = cn("ui-hero-overlay", className);

    return (
      <div
        {...props}
        className={classes}
        data-testid="hero-overlay"
        data-theme={dataTheme}
        ref={ref}
      >
        {children}
      </div>
    );
  },
);

HeroOverlay.displayName = "HeroOverlay";

export default HeroOverlay;
