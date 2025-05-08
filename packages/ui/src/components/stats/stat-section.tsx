import { forwardRef } from "react";

import { cn } from "../../helpers";

import type { IComponentBaseProps } from "../types";
import type { HTMLAttributes, ReactElement } from "react";

export type StatSectionProps = HTMLAttributes<HTMLDivElement> &
  IComponentBaseProps & {
    section: "title" | "value" | "desc" | "figure" | "actions";
  };

const StatSection = forwardRef<HTMLDivElement, StatSectionProps>(
  ({ children, section, className, ...props }, ref): ReactElement => {
    const classes = cn(className, {
      "ui-stat-title": section === "title",
      "ui-stat-value": section === "value",
      "ui-stat-desc": section === "desc",
      "ui-stat-figure": section === "figure",
      "ui-stat-actions": section === "actions",
    });

    return (
      <div {...props} className={classes} ref={ref}>
        {children}
      </div>
    );
  },
);

StatSection.displayName = "StatSection";

export default StatSection;
