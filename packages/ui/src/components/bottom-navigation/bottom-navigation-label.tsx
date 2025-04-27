import type { HTMLAttributes, ReactElement } from "react";
import { forwardRef } from "react";

import { cn } from "../../helpers";

export type BottomNavigationLabelProps = HTMLAttributes<HTMLSpanElement>;

const BottomNavigationLabel = forwardRef<
  HTMLSpanElement,
  BottomNavigationLabelProps
>(({ children, className, ...props }, ref): ReactElement => {
  const classes = cn("ui-btm-nav-label", className);
  return (
    <span {...props} className={classes} ref={ref}>
      {children}
    </span>
  );
});

BottomNavigationLabel.displayName = "BottomNavigationLabel";

export default BottomNavigationLabel;
