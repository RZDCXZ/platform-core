import { forwardRef } from "react";

import { cn } from "../../helpers";

import type { IComponentBaseProps } from "../types";
import type { HTMLAttributes, ReactElement } from "react";

export type StepsProps = HTMLAttributes<HTMLUListElement> &
  IComponentBaseProps & {
    vertical?: boolean;
    horizontal?: boolean;
  };

const Steps = forwardRef<HTMLUListElement, StepsProps>(
  (
    { children, dataTheme, className, vertical, horizontal, ...props },
    ref,
  ): ReactElement => {
    const classes = cn("ui-steps", className, {
      "ui-steps-vertical": vertical,
      "ui-steps-horizontal": horizontal,
    });

    return (
      <ul
        aria-label="Steps"
        role="group"
        {...props}
        className={classes}
        data-theme={dataTheme}
        ref={ref}
      >
        {children}
      </ul>
    );
  },
);

Steps.displayName = "Steps";
export default Steps;
