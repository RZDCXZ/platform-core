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
  className?: {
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
    className,
    value = "",
    onChange,
    disabled,
    ...rest
  } = props;
  const [showPassword, setShowPassword] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onChange?.(e);
  };

  return (
    <div
      className={cn(
        "flex items-center rounded-md border bg-white px-2 py-1 text-sm dark:bg-black",
        disabled && "cursor-not-allowed opacity-50",
        className?.wrapper,
      )}
    >
      {startIcon ? (
        <span className="text-muted-foreground mr-2">{startIcon}</span>
      ) : null}
      <Input
        type={showPassword ? "text" : "password"}
        value={value}
        onChange={handleChange}
        disabled={disabled}
        className={cn(
          "outline-hidden flex-1 border-0 bg-transparent p-0 shadow-none focus-visible:ring-0",
          className?.input,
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
            className?.toggleButton,
          )}
          tabIndex={-1}
        >
          {showPassword ? (
            <EyeOff className="size-4" />
          ) : (
            <Eye className="size-4" />
          )}
        </button>
      ) : null}
      {endIcon ? (
        <span className="text-muted-foreground ml-2">{endIcon}</span>
      ) : null}
    </div>
  );
}
