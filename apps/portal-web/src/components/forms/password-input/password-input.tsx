"use client";

import { Eye, EyeOff } from "lucide-react";
import React, { useState } from "react";

import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

export interface PasswordInputProps
  extends Omit<
    React.InputHTMLAttributes<HTMLInputElement>,
    "prefix" | "suffix" | "className" | "value"
  > {
  startIcon?: React.ReactNode;
  endIcon?: React.ReactNode;
  allowToggle?: boolean;
  /*
   * 接口里面请不要将className定义为object 实测定义为object是不能将属性正确传递的
   * 这里将参数名由className改为classNames 属性可正确传递
   */
  classNames?: {
    input?: string;
    wrapper?: string;
    toggleButton?: string;
  };
  value: string;
}

export function PasswordInput(props: PasswordInputProps) {
  const {
    startIcon,
    endIcon,
    allowToggle = true,
    classNames,
    value = "",
    onChange,
    disabled,
    ...rest
  } = props;
  const [showPassword, setShowPassword] = useState(false);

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
  };

  return (
    <div
      className={cn(
        "flex h-9 items-center rounded-lg border-[0.5px] bg-transparent px-3 py-2 text-sm dark:bg-black",
        disabled && "cursor-not-allowed opacity-50",
        classNames?.wrapper,
      )}
    >
      {startIcon ? (
        <span className="text-muted-foreground mr-2">{startIcon}</span>
      ) : null}
      <Input
        type={showPassword ? "text" : "password"}
        value={value}
        onChange={handleChange}
        onBlur={handleBlur}
        disabled={disabled}
        className={cn(
          "outline-hidden placeholder:text-placeholder! flex-1 border-0 bg-transparent p-0 text-sm leading-5 shadow-none placeholder:text-sm focus-visible:ring-0",
          classNames?.input,
        )}
        {...rest}
      />
      {allowToggle ? (
        <button
          type="button"
          onClick={() => {
            setShowPassword((v) => !v);
          }}
          className={cn(
            "text-muted-foreground hover:text-foreground ml-2 p-1",
            classNames?.toggleButton,
          )}
          tabIndex={-1}
        >
          {showPassword ? (
            <Eye className="size-4" />
          ) : (
            <EyeOff className="size-4" />
          )}
        </button>
      ) : null}
      {endIcon ? (
        <span className="text-muted-foreground ml-2">{endIcon}</span>
      ) : null}
    </div>
  );
}
