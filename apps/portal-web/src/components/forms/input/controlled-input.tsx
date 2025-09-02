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
  classNames?: {
    input?: string;
    wrapper?: string;
    clearButton?: string;
  };
  value: string; // 受控组件，value 必须是 string 类型
  "aria-invalid"?: boolean; // 添加错误状态支持
}

export function ControlledInput(props: ControlledInputProps) {
  const {
    prefix,
    suffix,
    allowClear,
    classNames,
    value = "", // 保证 value 是 string，避免 undefined
    onChange,
    onBlur: externalOnBlur,
    disabled,
    "aria-invalid": ariaInvalid,
    ...rest
  } = props;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onChange?.(e);
  };

  const handleBlur = (e: React.FocusEvent<HTMLInputElement>) => {
    // 失去焦点时自动去除前后空格
    const trimmedValue = e.target.value.trim();
    if (trimmedValue !== e.target.value) {
      e.target.value = trimmedValue;
      onChange?.(e);
    }
    // 调用外部传入的 onBlur 事件
    externalOnBlur?.(e);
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
        "flex h-9 items-center rounded-lg border-[0.5px] bg-transparent px-3 py-2 text-sm",
        disabled && "cursor-not-allowed opacity-50",
        classNames?.wrapper,
        ariaInvalid && "border-destructive", // 添加错误样式
      )}
    >
      {prefix ? (
        <span className="text-muted-foreground mr-2">{prefix}</span>
      ) : null}
      <Input
        {...rest}
        value={value}
        onChange={handleChange}
        onBlur={handleBlur}
        disabled={disabled}
        className={cn(
          "outline-hidden placeholder:text-placeholder! flex-1 border-0 p-0 shadow-none focus-visible:ring-0",
          classNames?.input,
        )}
      />
      {allowClear && !!value && !disabled ? (
        <button
          type="button"
          onClick={handleClear}
          className={cn(
            "bg-muted text-muted-foreground hover:text-foreground ml-2 size-[18px] rounded-full",
            classNames?.clearButton,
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
