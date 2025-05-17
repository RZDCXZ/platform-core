import { forwardRef } from "react";

import { cn } from "../../helpers";

import type {
  ComponentColor,
  ComponentSize,
  IComponentBaseProps,
} from "../types";
import type { InputHTMLAttributes, ReactElement } from "react";

export type FileInputProps = Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "size"
> &
  IComponentBaseProps & {
    size?: ComponentSize;
    color?: ComponentColor;
    bordered?: boolean;
  };

const FileInput = forwardRef<HTMLInputElement, FileInputProps>(
  (
    { className, size, color, bordered, dataTheme, ...props },
    ref,
  ): ReactElement => {
    const classes = cn("ui-file-input", className, {
      "ui-file-input-lg": size === "lg",
      "ui-file-input-md": size === "md",
      "ui-file-input-sm": size === "sm",
      "ui-file-input-xs": size === "xs",
      "ui-file-input-primary": color === "primary",
      "ui-file-input-secondary": color === "secondary",
      "ui-file-input-accent": color === "accent",
      "ui-file-input-ghost": color === "ghost",
      "ui-file-input-info": color === "info",
      "ui-file-input-success": color === "success",
      "ui-file-input-warning": color === "warning",
      "ui-file-input-error": color === "error",
      "ui-file-input-bordered": bordered,
    });
    return (
      <input
        {...props}
        className={classes}
        data-testid="file-input"
        data-theme={dataTheme}
        ref={ref}
        type="file"
      />
    );
  },
);

FileInput.displayName = "FileInput";

export default FileInput;
