import type { HTMLAttributes, ReactElement } from "react";
import { forwardRef } from "react";

import { cn } from "../../helpers";
import type { IComponentBaseProps } from "../types";

import type { IndicatorItemProps as ItemProps } from "./indicator-item";

export type IndicatorItemProps = ItemProps;
export type IndicatorProps = HTMLAttributes<HTMLDivElement> &
  IComponentBaseProps;

const classesFn = ({ className }: Pick<IndicatorProps, "className"> = {}) =>
  cn("ui-indicator", className);

const Indicator = forwardRef<HTMLDivElement, IndicatorProps>(
  ({ children, className, dataTheme, ...props }, ref): ReactElement => {
    return (
      <div
        {...props}
        className={classesFn({ className })}
        data-theme={dataTheme}
        ref={ref}
      >
        {children}
      </div>
    );
  },
);

export default Object.assign(Indicator, {
  className: classesFn,
});

Indicator.displayName = "Indicator";
