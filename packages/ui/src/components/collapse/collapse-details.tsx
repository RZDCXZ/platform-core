"use client";

import { forwardRef } from "react";

import { classesFn } from "./collapse";

import type { CollapseProps } from "./collapse";
import type { ReactElement } from "react";

export type CollapseDetailsProps = Omit<
  CollapseProps<HTMLDetailsElement>,
  "checkbox" | "onOpen" | "onClose" | "onToggle"
>;
const CollapseDetails = forwardRef<HTMLDetailsElement, CollapseDetailsProps>(
  (
    { children, icon, open, dataTheme, className, ...props },
    ref,
  ): ReactElement => (
    <details
      {...props}
      className={classesFn({
        className,
        icon,
        open,
      })}
      data-theme={dataTheme}
      open={open}
      ref={ref}
    >
      {children}
    </details>
  ),
);

CollapseDetails.displayName = "CollapseDetails";

export default CollapseDetails;
