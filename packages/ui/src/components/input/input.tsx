import { forwardRef, useEffect, useState } from "react";

import { cn } from "../../helpers";
import { Button } from "../button";
import { XIcon } from "../icons";

import type {
  ComponentColor,
  ComponentSize,
  IComponentBaseProps,
} from "../types";
import type { InputHTMLAttributes, ReactElement } from "react";

export type InputProps = Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "size" | "color"
> &
  IComponentBaseProps & {
    bordered?: boolean;
    borderOffset?: boolean;
    size?: ComponentSize;
    color?: ComponentColor;
    showClear?: boolean;
    onClear?: () => void;
  };

const Input = forwardRef<HTMLInputElement, InputProps>(
  (
    {
      value,
      placeholder,
      bordered = true,
      borderOffset,
      size,
      color,
      dataTheme,
      className,
      type,
      showClear = false,
      ...props
    },
    ref,
  ): ReactElement => {
    const [inputValue, setInputValue] = useState(value || "");
    useEffect(() => {
      setInputValue(value || "");
    }, [value]);
    const handleClear = () => {
      setInputValue("");
      if (props.onChange) {
        props.onChange({
          target: { value: "" },
        } as React.ChangeEvent<HTMLInputElement>);
      }
      if (props.onClear) {
        props.onClear();
      }
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      setInputValue(e.target.value);
      if (props.onChange) {
        props.onChange(e);
      }
    };

    const classes = cn(
      "ui-input focus:ui-outline-offset-0 ui-border-0",
      className,
      {
        "ui-input-lg": size === "lg",
        "ui-input-md": size === "md",
        "ui-input-sm": size === "sm",
        "ui-input-xs": size === "xs",
        "ui-input-primary": color === "primary",
        "ui-input-secondary": color === "secondary",
        "ui-input-accent": color === "accent",
        "ui-input-ghost": color === "ghost",
        "ui-input-info": color === "info",
        "ui-input-success": color === "success",
        "ui-input-warning": color === "warning",
        "ui-input-error": color === "error",
      },
    );

    return (
      <div
        className={cn("ui-w-full ui-flex ui-items-center ui-justify-start", {
          "ui-border ui-input-bordered": bordered,
          "ui-border-offset": borderOffset,
          "ui-pr-3": showClear,
        })}
      >
        <input
          {...props}
          className={`${classes} ui-pr-7 focus-within:!ui-border-transparent`}
          data-theme={dataTheme}
          onChange={handleChange}
          placeholder={placeholder}
          ref={ref}
          type={type}
          value={inputValue}
        />
        {showClear && inputValue ? (
          <Button onClick={handleClear} shape="circle" size="xs">
            <XIcon className="ui-text-secondary" size={12} />
          </Button>
        ) : null}
      </div>
    );
  },
);

Input.displayName = "Input";

export default Input;
