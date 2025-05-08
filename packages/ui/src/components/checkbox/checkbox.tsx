"use client";

import { forwardRef, useEffect, useImperativeHandle, useRef } from "react";

import { cn } from "../../helpers";

import type {
  ComponentColor,
  ComponentSize,
  IComponentBaseProps,
} from "../types";
import type { InputHTMLAttributes, ReactElement } from "react";

export type CheckboxProps = Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "size"
> &
  IComponentBaseProps & {
    color?: Exclude<ComponentColor, "ghost">;
    size?: ComponentSize;
    indeterminate?: boolean;
  };

const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(
  (
    { color, size, indeterminate, dataTheme, className, ...props },
    ref,
  ): ReactElement => {
    const classes = cn("ui-checkbox", className, {
      "ui-checkbox-lg": size === "lg",
      "ui-checkbox-md": size === "md",
      "ui-checkbox-sm": size === "sm",
      "ui-checkbox-xs": size === "xs",
      "ui-checkbox-primary": color === "primary",
      "ui-checkbox-secondary": color === "secondary",
      "ui-checkbox-accent": color === "accent",
      "ui-checkbox-info": color === "info",
      "ui-checkbox-success": color === "success",
      "ui-checkbox-warning": color === "warning",
      "ui-checkbox-error": color === "error",
    });

    const checkboxRef = useRef<HTMLInputElement>(null);
    // eslint-disable-next-line @typescript-eslint/no-non-null-assertion -- 模板遗留问题，暂时忽略
    useImperativeHandle(ref, () => checkboxRef.current!);

    useEffect(() => {
      if (!checkboxRef.current) {
        return;
      }

      checkboxRef.current.indeterminate = Boolean(indeterminate);
    }, [indeterminate]);

    return (
      <input
        {...props}
        className={classes}
        data-theme={dataTheme}
        ref={checkboxRef}
        type="checkbox"
      />
    );
  },
);

Checkbox.displayName = "Checkbox";

export default Checkbox;
