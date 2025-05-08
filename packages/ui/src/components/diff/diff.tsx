import { forwardRef } from "react";

import { cn } from "../../helpers";

import type { IComponentBaseProps } from "../types";
import type { HTMLAttributes, ReactElement, ReactNode } from "react";

export type DiffProps = HTMLAttributes<HTMLDivElement> &
  IComponentBaseProps & {
    secondItem: ReactNode;
  };

const Diff = forwardRef<HTMLDivElement, DiffProps>(
  (
    { dataTheme, className, children, secondItem, ...props },
    ref,
  ): ReactElement => {
    const classes = cn("ui-diff ui-aspect-[16/9]", className);

    return (
      <div {...props} className={classes} data-theme={dataTheme} ref={ref}>
        <div className="ui-diff-item-1">{children}</div>
        <div className="ui-diff-item-2">{secondItem}</div>
        <div className="ui-diff-resizer" />
      </div>
    );
  },
);

Diff.displayName = "Diff";

export default Diff;
