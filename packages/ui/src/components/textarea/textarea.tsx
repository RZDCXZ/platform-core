import { forwardRef } from "react";

import { cn } from "../../helpers";

import type {
  ComponentColor,
  ComponentSize,
  IComponentBaseProps,
} from "../types";
import type { ReactElement, TextareaHTMLAttributes } from "react";

export type TextareaProps = Omit<
  TextareaHTMLAttributes<HTMLTextAreaElement>,
  "color"
> &
  IComponentBaseProps & {
    color?: ComponentColor;
    size?: ComponentSize;
    bordered?: boolean;
    borderOffset?: boolean;
  };

const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  (
    {
      bordered = true,
      borderOffset,
      color,
      size,
      dataTheme,
      className,
      ...props
    },
    ref,
  ): ReactElement => {
    const classes = cn("ui-textarea", className, {
      "ui-textarea-lg": size === "lg",
      "ui-textarea-md": size === "md",
      "ui-textarea-sm": size === "sm",
      "ui-textarea-xs": size === "xs",
      "ui-textarea-primary": color === "primary",
      "ui-textarea-secondary": color === "secondary",
      "ui-textarea-accent": color === "accent",
      "ui-textarea-ghost": color === "ghost",
      "ui-textarea-info": color === "info",
      "ui-textarea-success": color === "success",
      "ui-textarea-warning": color === "warning",
      "ui-textarea-error": color === "error",
      "ui-textarea-bordered": bordered,
      "focus:ui-outline-offset-0": !borderOffset,
    });

    return (
      <textarea
        {...props}
        className={classes}
        data-theme={dataTheme}
        ref={ref}
      />
    );
  },
);

Textarea.displayName = "Textarea";

export default Textarea;
