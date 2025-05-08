import { forwardRef } from "react";

import { cn } from "../../helpers";

import type { HTMLAttributes, ReactElement } from "react";

export type DescriptionContentProps = HTMLAttributes<HTMLDivElement>;

const DescriptionContent = forwardRef<HTMLDivElement, DescriptionContentProps>(
  ({ children, className, ...props }, ref): ReactElement => {
    const classes = cn("ui-grid ui-gap-6", className);

    return (
      <div {...props} className={classes} ref={ref}>
        {children}
      </div>
    );
  },
);

DescriptionContent.displayName = "DescriptionContent";

export default DescriptionContent;
