"use client";

import type { ReactNode } from "react";
import { useState } from "react";

import type { Control, FieldPath, FieldValues } from "react-hook-form";


import { Button } from "../../button/index";
import { Eye, EyeOff } from "../../icons";
import { type InputProps } from "../../input/index";
import { FormInput } from "../form-input";

type FormInputPasswordProps<
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
> = Omit<InputProps, "name"> & {
  control: Control<TFieldValues>;
  name: TName;
  startIcon?: ReactNode;
  endIcon?: ReactNode;
};

function FormInputPassword<
  TFieldValues extends FieldValues = FieldValues,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars -- 模板遗留问题，暂时忽略
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
>({ ...props }: FormInputPasswordProps<TFieldValues>) {
  const [showPassword, setShowPassword] = useState(false);

  return (
    <FormInput
      {...props}
      endIcon={
        <Button
          aria-label="Show/Hide password"
          className="hover:ui-bg-base-content/10"
          color="ghost"
          onClick={() => {
            setShowPassword(!showPassword);
          }}
          shape="circle"
          size="xs"
          type="button"
        >
          {showPassword ? (
            <EyeOff className="ui-text-base-content/80" size={18} />
          ) : (
            <Eye className="ui-text-base-content/80" size={16} />
          )}
        </Button>
      }
      type={showPassword ? "text" : "password"}
    />
  );
}

export { FormInputPassword };
