"use client";

import type { ReactElement } from "react";
import { forwardRef } from "react";

import type { CollapseProps } from "./collapse";
import { classesFn } from "./collapse";

export type CollapseDetailsProps = Omit<
  CollapseProps<HTMLDetailsElement>,
  "checkbox" | "onOpen" | "onClose" | "onToggle"
>;
const CollapseDetails = forwardRef<HTMLDetailsElement, CollapseDetailsProps>(
  (
    { children, icon, open, dataTheme, className, ...props },
    ref,
  ): ReactElement => {
    return (
      <details
        {...props}
        className={classesFn({ className, icon, open })}
        data-theme={dataTheme}
        open={open}
        ref={ref}
      >
        {children}
      </details>
    );
  },
);

CollapseDetails.displayName = "CollapseDetails";

export default CollapseDetails;
