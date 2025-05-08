import { forwardRef } from "react";

import { cn } from "../../helpers";

import type { IComponentBaseProps } from "../types";
import type { HTMLAttributes, ReactElement } from "react";

export type HeroProps = HTMLAttributes<HTMLDivElement> & IComponentBaseProps;

const Hero = forwardRef<HTMLDivElement, HeroProps>(
  ({ dataTheme, className, children, ...props }, ref): ReactElement => {
    const classes = cn("ui-hero", className);

    return (
      <div
        role="banner"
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

Hero.displayName = "Hero";

export default Hero;
