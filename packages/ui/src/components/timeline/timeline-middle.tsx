import { forwardRef } from "react";

import { cn } from "../../helpers";

import type { HTMLAttributes } from "react";

// eslint-disable-next-line @typescript-eslint/ban-types -- 模板遗留问题，暂时忽略
export type TimelineMiddleProps = HTMLAttributes<HTMLDivElement> & {};

const TimelineMiddle = forwardRef<HTMLDivElement, TimelineMiddleProps>(
  (
    {
      children = (
        <svg
          className="ui-size-5"
          fill="currentColor"
          viewBox="0 0 20 20"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            clipRule="evenodd"
            d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.857-9.809a.75.75 0 00-1.214-.882l-3.483 4.79-1.88-1.88a.75.75 0 10-1.06 1.061l2.5 2.5a.75.75 0 001.137-.089l4-5.5z"
            fillRule="evenodd"
          />
        </svg>
      ),
      className,
      ...props
    },
    ref,
  ) => {
    const classes = cn("ui-timeline-middle", className);
    return (
      <div {...props} className={classes} ref={ref}>
        {children}
      </div>
    );
  },
);

TimelineMiddle.displayName = "Timeline Middle";
export default TimelineMiddle;
