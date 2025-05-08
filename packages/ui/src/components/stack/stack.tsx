import { forwardRef } from "react";

import { cn } from "../../helpers";

import type { IComponentBaseProps } from "../types";
import type { HTMLAttributes, ReactElement } from "react";

export type StackProps = HTMLAttributes<HTMLDivElement> & IComponentBaseProps;

const Stack = forwardRef<HTMLDivElement, StackProps>(
  ({ dataTheme, className, children, ...props }, ref): ReactElement => {
    const classes = cn("ui-stack", className);

    return (
      <div
        aria-label="Stack"
        {...props}
        className={classes}
        data-theme={dataTheme}
        ref={ref}
      >
        {children}
      </div>
    );
  },
);

Stack.displayName = "Stack";

export default Stack;
