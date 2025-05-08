import { forwardRef } from "react";

import { cn } from "../../helpers";

import type { HTMLAttributes } from "react";

export type ModalHeaderProps = HTMLAttributes<HTMLDivElement>;

const ModalHeader = forwardRef<HTMLDivElement, ModalHeaderProps>(
  ({ children, className, ...props }, ref) => {
    const classes = cn("ui-w-full ui-mb-8 ui-text-xl", className);
    return (
      <div {...props} className={classes} ref={ref}>
        {children}
      </div>
    );
  },
);

ModalHeader.displayName = "ModalHeader";

export default ModalHeader;
