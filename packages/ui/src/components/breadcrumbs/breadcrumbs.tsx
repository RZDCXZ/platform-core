import { forwardRef } from "react";

import { cn } from "../../helpers";

import type { IComponentBaseProps } from "../types";
import type { HTMLAttributes, ReactElement, ReactNode, Ref } from "react";

export type BreadcrumbsProps = HTMLAttributes<HTMLDivElement> &
  IComponentBaseProps & {
    children?: ReactNode;
    innerRef?: Ref<HTMLUListElement>;
    innerProps?: HTMLAttributes<HTMLUListElement>;
  };

const Breadcrumbs = forwardRef<HTMLDivElement, BreadcrumbsProps>(
  (
    { children, dataTheme, className, innerProps, innerRef, ...props },
    ref,
  ): ReactElement => {
    const classes = cn("ui-breadcrumbs", "ui-text-sm", className);

    return (
      <div
        aria-label="Breadcrumbs"
        {...props}
        className={classes}
        data-theme={dataTheme}
        ref={ref}
      >
        <ul {...innerProps} ref={innerRef}>
          {children}
        </ul>
      </div>
    );
  },
);

Breadcrumbs.displayName = "Breadcrumbs";

export default Breadcrumbs;
