import { X } from "lucide-react";
import React from "react";

import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

export interface ControlledInputProps
  extends Omit<
    React.InputHTMLAttributes<HTMLInputElement>,
    "prefix" | "suffix" | "className" | "value"
  > {
  prefix?: React.ReactNode;
  suffix?: React.ReactNode;
  allowClear?: boolean;
  className?: {
    input?: string;
    wrapper?: string;
    clearButton?: string;
  };
  value: string; // 受控组件，value 必须是 string 类型
}

export function ControlledInput(props: ControlledInputProps) {
  const {
    prefix,
    suffix,
    allowClear,
    className,
    value = "", // 保证 value 是 string，避免 undefined
    onChange,
    disabled,
    ...rest
  } = props;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onChange?.(e);
  };

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation();
    const emptyValue = "";

    // 构造清空事件，保持受控模式
    const event = {
      ...e,
      target: { ...e.target, value: emptyValue },
      currentTarget: { ...e.currentTarget, value: emptyValue },
    };
    onChange?.(event as unknown as React.ChangeEvent<HTMLInputElement>);
  };

  return (
    <div
      className={cn(
        "flex items-center rounded-md border bg-white px-2 py-1 text-sm dark:bg-black",
        disabled && "cursor-not-allowed opacity-50",
        className?.wrapper,
      )}
    >
      {prefix ? (
        <span className="text-muted-foreground mr-2">{prefix}</span>
      ) : null}
      <Input
        value={value}
        onChange={handleChange}
        disabled={disabled}
        className={cn(
          "outline-hidden flex-1 border-0 bg-transparent p-0 shadow-none focus-visible:ring-0",
          className?.input,
        )}
        {...rest}
      />
      {allowClear && !!value && !disabled ? (
        <button
          type="button"
          onClick={handleClear}
          className={cn(
            "bg-muted text-muted-foreground hover:text-foreground ml-2 rounded-full p-1",
            className?.clearButton,
          )}
        >
          <X className="size-4" />
        </button>
      ) : null}
      {suffix ? (
        <span className="text-muted-foreground ml-2">{suffix}</span>
      ) : null}
    </div>
  );
}
