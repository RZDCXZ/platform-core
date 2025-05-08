import { forwardRef } from "react";

import { cn } from "../../helpers";

import type { HTMLAttributes } from "react";

export type TimelineStartProps = HTMLAttributes<HTMLDivElement> & {
  box?: boolean;
};

const TimelineStart = forwardRef<HTMLDivElement, TimelineStartProps>(
  ({ children, className, box, ...props }, ref) => {
    const classes = cn(
      "ui-timeline-start",
      {
        "ui-timeline-box": box,
      },
      className,
    );
    return (
      <div {...props} className={classes} ref={ref}>
        {children}
      </div>
    );
  },
);

TimelineStart.displayName = "TimelineStart";
export default TimelineStart;
