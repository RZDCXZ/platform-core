import { forwardRef } from "react";

import { cn } from "../../helpers";

import type {
  ComponentColor,
  ComponentSize,
  IComponentBaseProps,
} from "../types";
import type { InputHTMLAttributes, ReactElement } from "react";

export type ToggleProps = Omit<InputHTMLAttributes<HTMLInputElement>, "size"> &
  IComponentBaseProps & {
    color?: ComponentColor;
    size?: ComponentSize;
  };

const Toggle = forwardRef<HTMLInputElement, ToggleProps>(
  ({ color, size, dataTheme, className, ...props }, ref): ReactElement => {
    const classes = cn("ui-toggle", className, {
      "ui-toggle-lg": size === "lg",
      "ui-toggle-md": size === "md",
      "ui-toggle-sm": size === "sm",
      "ui-toggle-xs": size === "xs",
      "ui-toggle-primary": color === "primary",
      "ui-toggle-secondary": color === "secondary",
      "ui-toggle-accent": color === "accent",
      "ui-toggle-info": color === "info",
      "ui-toggle-success": color === "success",
      "ui-toggle-warning": color === "warning",
      "ui-toggle-error": color === "error",
    });

    return (
      <input
        {...props}
        className={classes}
        data-theme={dataTheme}
        ref={ref}
        type="checkbox"
      />
    );
  },
);

Toggle.displayName = "Toggle";

export default Toggle;
