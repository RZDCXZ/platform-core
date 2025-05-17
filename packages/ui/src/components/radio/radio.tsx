import { forwardRef } from "react";

import { cn } from "../../helpers";

import type {
  ComponentColor,
  ComponentSize,
  IComponentBaseProps,
} from "../types";
import type { InputHTMLAttributes, ReactElement } from "react";

export type RadioProps = Omit<InputHTMLAttributes<HTMLInputElement>, "size"> &
  IComponentBaseProps & {
    color?: ComponentColor;
    size?: ComponentSize;
  };

const Radio = forwardRef<HTMLInputElement, RadioProps>(
  (
    { color, size, name, dataTheme, className, ...props },
    ref,
  ): ReactElement => {
    const classes = cn("ui-radio", className, {
      "ui-radio-lg": size === "lg",
      "ui-radio-md": size === "md",
      "ui-radio-sm": size === "sm",
      "ui-radio-xs": size === "xs",
      "ui-radio-primary": color === "primary",
      "ui-radio-secondary": color === "secondary",
      "ui-radio-accent": color === "accent",
      "ui-radio-info": color === "info",
      "ui-radio-success": color === "success",
      "ui-radio-warning": color === "warning",
      "ui-radio-error": color === "error",
    });

    return (
      <input
        {...props}
        className={classes}
        data-theme={dataTheme}
        name={name}
        ref={ref}
        type="radio"
      />
    );
  },
);

Radio.displayName = "Radio";

export default Radio;
