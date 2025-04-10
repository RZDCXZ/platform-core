"use client";

import type { HTMLAttributes, ReactElement } from "react";

import { cn } from "../../helpers";
import type { IComponentBaseProps } from "../types";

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
