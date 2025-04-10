import type { ReactElement } from "react";
import { forwardRef } from "react";

import { cn } from "../../helpers";

import type { CollapseTitleProps } from "./collapse-title";

const classesFn = ({ className }: Pick<CollapseTitleProps, "className">) =>
  cn("ui-collapse-title", className);

export type CollapseSummaryProps = CollapseTitleProps<HTMLElement>;
export const CollapseSummary = forwardRef<HTMLElement, CollapseSummaryProps>(
  ({ children, className }, ref): ReactElement => {
    return (
      <summary className={classesFn({ className })} ref={ref}>
        {children}
      </summary>
    );
  },
);

CollapseSummary.displayName = "CollapseSummary";

export default CollapseSummary;
