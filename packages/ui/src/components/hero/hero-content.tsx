import { forwardRef } from "react";

import { cn } from "../../helpers";

import type { IComponentBaseProps } from "../types";
import type { HTMLAttributes, ReactElement } from "react";

export type HeroContentProps = HTMLAttributes<HTMLDivElement> &
  IComponentBaseProps;

const HeroContent = forwardRef<HTMLDivElement, HeroContentProps>(
  ({ dataTheme, className, children, ...props }, ref): ReactElement => {
    const classes = cn("ui-hero-content", className);

    return (
      <div {...props} className={classes} data-theme={dataTheme} ref={ref}>
        {children}
      </div>
    );
  },
);

HeroContent.displayName = "HeroContent";

export default HeroContent;
