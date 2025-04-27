import type { HTMLAttributes, ReactElement } from "react";
import { forwardRef } from "react";

export type DescriptionProps = HTMLAttributes<HTMLDivElement>;

const Description = forwardRef<HTMLDivElement, DescriptionProps>(
  ({ className, children, ...props }, ref): ReactElement => {
    return (
      <div {...props} className={`ui-text-[14px] ${className}`} ref={ref}>
        {children}
      </div>
    );
  },
);

Description.displayName = "Description";

export default Description;
