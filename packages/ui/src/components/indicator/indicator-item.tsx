import type { HTMLAttributes, ReactElement } from "react";
import { forwardRef } from "react";

import { cn } from "../../helpers";
import type { IComponentBaseProps } from "../types";

export type IndicatorItemProps = HTMLAttributes<HTMLDivElement> &
  IComponentBaseProps & {
    horizontal?: "start" | "center" | "end";
    vertical?: "top" | "middle" | "bottom";
  };
const classesFn = ({
  className,
  horizontal,
  vertical,
}: Pick<IndicatorItemProps, "className" | "horizontal" | "vertical"> = {}) =>
  cn("ui-indicator-item", className, {
    "ui-indicator-start": horizontal === "start",
    "ui-indicator-center": horizontal === "center",
    "ui-indicator-end": horizontal === "end",
    "ui-indicator-top": vertical === "top",
    "ui-indicator-middle": vertical === "middle",
    "ui-indicator-bottom": vertical === "bottom",
  });

const IndicatorItem = forwardRef<HTMLDivElement, IndicatorItemProps>(
  (
    { children, horizontal = "end", vertical = "top", className, ...props },
    ref,
  ): ReactElement => {
    return (
      <div
        aria-label="Indicator"
        {...props}
        className={classesFn({ className, horizontal, vertical })}
        ref={ref}
      >
        {children}
      </div>
    );
  },
);
IndicatorItem.displayName = "IndicatorItem";

export default Object.assign(IndicatorItem, { className: classesFn });
