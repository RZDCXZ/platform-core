import { Controller } from "react-hook-form";

import { cn } from "../../../helpers";
import { type TextareaProps } from "../../textarea/index";
import { Textarea } from "../../textarea/index";

import type { ReactNode } from "react";
import type { Control, FieldPath, FieldValues } from "react-hook-form";

type FormTextareaProps<
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
> = Omit<TextareaProps, "name"> & {
  control: Control<TFieldValues>;
  name: TName;
  startIcon?: ReactNode;
  endIcon?: ReactNode;
  wrapperClassName?: string;
};

function FormTextarea<
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
>({
  control,
  name,
  placeholder,
  className,
  startIcon,
  endIcon,
  wrapperClassName,
  ...other
}: FormTextareaProps<TFieldValues, TName>) {
  return (
    <Controller<TFieldValues, TName>
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <>
          <div
            className={cn(
              // "ui-form-control ui-flex ui-flex-row ui-items-center ui-rounded-box ui-border ui-border-base-content/20 ui-px-3",
              wrapperClassName,
              {
                "ui-border-error/60": fieldState.invalid,
                "ui-bg-base-content/10": other.disabled,
              },
            )}
          >
            {startIcon}
            <Textarea
              {...field}
              {...other}
              className={cn(className, "ui-transition-all", {
                "focus:!ui-outline-offset-1 focus:ui-outline-red-500":
                  fieldState.invalid,
              })}
              placeholder={fieldState.invalid ? " " : placeholder}
            />
            {endIcon}
          </div>
          {fieldState.invalid ? (
            <span className="ui-mt-1 ui-text-sm ui-text-error">
              {fieldState.error?.message}
            </span>
          ) : null}
        </>
      )}
    />
  );
}

export { FormTextarea };
