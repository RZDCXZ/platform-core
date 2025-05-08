import { forwardRef } from "react";

import { cn } from "../../helpers";

import type { ComponentSize, IComponentBaseProps } from "../types";
import type { HTMLAttributes, ReactElement } from "react";

export type TabsProps = HTMLAttributes<HTMLDivElement> &
  IComponentBaseProps & {
    variant?: "bordered" | "lifted" | "boxed";
    size?: ComponentSize;
  };

const Tabs = forwardRef<HTMLDivElement, TabsProps>(
  ({ children, className, variant, size }, ref): ReactElement => {
    const classes = cn("ui-tabs", className, {
      "ui-tabs-boxed": variant === "boxed",
      "ui-tabs-bordered": variant === "bordered",
      "ui-tabs-lifted": variant === "lifted",
      "ui-tabs-lg": size === "lg",
      "ui-tabs-md": size === "md",
      "ui-tabs-sm": size === "sm",
      "ui-tabs-xs": size === "xs",
    });

    return (
      <div className={classes} ref={ref} role="tablist">
        {children}
      </div>
    );
  },
);

Tabs.displayName = "Tabs";

export default Tabs;
