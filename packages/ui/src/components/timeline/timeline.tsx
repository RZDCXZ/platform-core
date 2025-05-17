import { forwardRef } from "react";

import { cn } from "../../helpers";

import type { IComponentBaseProps } from "../types";
import type { HTMLAttributes, ReactElement } from "react";

export type TimelineProps = HTMLAttributes<HTMLUListElement> &
  IComponentBaseProps & {
    vertical?: boolean;
    horizontal?: boolean;
    responsive?: boolean;
    snap?: boolean;
    compact?: boolean;
  };

const Timeline = forwardRef<HTMLUListElement, TimelineProps>(
  (
    {
      dataTheme,
      className,
      vertical,
      horizontal,
      responsive,
      snap,
      compact,
      children,
      ...props
    },
    ref,
  ): ReactElement => {
    const classes = cn(
      "ui-timeline",
      {
        "ui-timeline-vertical": vertical,
        "ui-timeline-horizontal": horizontal,
        "ui-timeline-vertical lg:ui-timeline-horizontal": responsive,
        "ui-timeline-snap-icon": snap,
        "ui-timeline-compact": compact,
      },
      className,
    );

    return (
      <ul {...props} className={classes} data-theme={dataTheme} ref={ref}>
        {children}
      </ul>
    );
  },
);

Timeline.displayName = "Timeline";

export default Timeline;
