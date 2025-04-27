import type { InputHTMLAttributes, ReactElement } from "react";
import { forwardRef } from "react";

import { cn } from "../../helpers";
import type {
  ComponentColor,
  ComponentSize,
  IComponentBaseProps,
} from "../types";

export type RangeProps = Omit<InputHTMLAttributes<HTMLInputElement>, "size"> &
  IComponentBaseProps & {
    color?: ComponentColor;
    size?: ComponentSize;
    displayTicks?: boolean;
    ticksStep?: number;
  };

const Range = forwardRef<HTMLInputElement, RangeProps>(
  (
    {
      color,
      size,
      step,
      displayTicks,
      ticksStep,
      dataTheme,
      className,
      ...props
    },
    ref,
  ): ReactElement => {
    const classes = cn("ui-range", className, {
      "ui-range-lg": size === "lg",
      "ui-range-md": size === "md",
      "ui-range-sm": size === "sm",
      "ui-range-xs": size === "xs",
      "ui-range-primary": color === "primary",
      "ui-range-secondary": color === "secondary",
      "ui-range-accent": color === "accent",
      "ui-range-info": color === "info",
      "ui-range-success": color === "success",
      "ui-range-warning": color === "warning",
      "ui-range-error": color === "error",
    });

    const calculatedDisplayTicks = displayTicks ?? step !== undefined;
    const calculatedStep = step !== undefined ? Number(step) : 1; // default value per HTML standard
    const calculatedTicksStep = ticksStep ?? calculatedStep;
    const min = props.min !== undefined ? Number(props.min) : 0; // default value per HTML standard
    const max = props.max !== undefined ? Number(props.max) : 100; // default value per HTML standard

    // use Math.max to solve multiple issues with negative numbers throwing errors
    const numTicks =
      Math.max(Math.ceil((max - min) / calculatedTicksStep), 1) + 1;

    return (
      <>
        <input
          {...props}
          className={classes}
          data-theme={dataTheme}
          ref={ref}
          step={step}
          type="range"
        />
        {calculatedDisplayTicks ? (
          <div className="ui-flex ui-w-full ui-justify-between ui-px-2 ui-text-xs">
            {/* eslint-disable-next-line @typescript-eslint/no-unsafe-assignment -- 模板遗留问题，暂时忽略 */}
            {[...Array(numTicks)].map((_, i) => {
              // eslint-disable-next-line react/no-array-index-key -- 模板遗留问题，暂时忽略
              return <span key={i}>|</span>;
            })}
          </div>
        ) : null}
      </>
    );
  },
);

Range.displayName = "Range";

export default Range;
