import { forwardRef } from "react";

import { cn } from "../../helpers";

import type { IComponentBaseProps } from "../types";
import type { HTMLAttributes, ReactElement } from "react";

export type SkeletonProps = HTMLAttributes<HTMLDivElement> &
  IComponentBaseProps & {};

const Skeleton = forwardRef<HTMLDivElement, SkeletonProps>(
  ({ dataTheme, className, children, ...props }, ref): ReactElement => {
    const classes = cn("ui-skeleton", className);

    return (
      <div {...props} className={classes} data-theme={dataTheme} ref={ref}>
        {children}
      </div>
    );
  },
);

Skeleton.displayName = "Skeleton";

export default Skeleton;
