import { forwardRef } from "react";

import { cn } from "../../helpers";

import type { AnchorHTMLAttributes, ReactElement } from "react";

export type TabProps = AnchorHTMLAttributes<HTMLAnchorElement> & {
  active?: boolean;
  disabled?: boolean;
};

const Tab = forwardRef<HTMLAnchorElement, TabProps>(
  ({ children, className, active, disabled, ...props }, ref): ReactElement => {
    const classes = cn("ui-tab", className, {
      "ui-tab-active": active,
      "ui-tab-disabled": disabled,
    });
    return (
      <a role="tab" {...props} className={classes} ref={ref}>
        {children}
      </a>
    );
  },
);

Tab.displayName = "Tab";

export default Tab;
