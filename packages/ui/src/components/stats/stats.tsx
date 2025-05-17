import { forwardRef } from "react";

import { cn } from "../../helpers";

import type { IComponentBaseProps } from "../types";
import type { HTMLAttributes, ReactElement } from "react";

export type StatsProps = HTMLAttributes<HTMLDivElement> &
  IComponentBaseProps & {
    direction?: "horizontal" | "vertical";
  };

const Stats = forwardRef<HTMLDivElement, StatsProps>(
  (
    { direction = "horizontal", dataTheme, className, children, ...props },
    ref,
  ): ReactElement => {
    const classes = cn("ui-stats", className, {
      "ui-stats-vertical": direction === "vertical",
      "ui-stats-horizontal": direction === "horizontal",
    });

    return (
      <div {...props} className={classes} data-theme={dataTheme} ref={ref}>
        {children}
      </div>
    );
  },
);

Stats.displayName = "Stats";

export default Stats;
