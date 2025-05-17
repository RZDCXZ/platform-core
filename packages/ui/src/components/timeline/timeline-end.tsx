import { forwardRef } from "react";

import { cn } from "../../helpers";

import type { HTMLAttributes } from "react";

export type TimelineEndProps = HTMLAttributes<HTMLDivElement> & {
  box?: boolean;
};

const TimelineEnd = forwardRef<HTMLDivElement, TimelineEndProps>(
  ({ children, className, box = true, ...props }, ref) => {
    const classes = cn(
      "ui-timeline-end",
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

TimelineEnd.displayName = "TimelineEnd";
export default TimelineEnd;
