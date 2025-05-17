"use client";

import { cn } from "../../helpers";

import type { IComponentBaseProps } from "../types";
import type { HTMLAttributes, ReactElement } from "react";

export type CollapseContentProps = HTMLAttributes<HTMLDivElement> &
  IComponentBaseProps;

function CollapseContent({
  children,
  className,
  ...props
}: CollapseContentProps): ReactElement {
  const classes = cn("ui-collapse-content", className);

  return (
    <div {...props} className={classes}>
      {children}
    </div>
  );
}

export default CollapseContent;
