import type { ReactNode } from "react";

import type { Control, FieldPath, FieldValues } from "react-hook-form";
import { Controller } from "react-hook-form";

import { cn } from "../../../helpers";
import { Input, type InputProps } from "../../input/index";

export type FormInputProps<
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
> = Omit<InputProps, "name"> & {
  control: Control<TFieldValues>;
  name: TName;
  startIcon?: ReactNode;
  endIcon?: ReactNode;
  wrapperClassName?: string;
  inputRef?: React.RefObject<HTMLInputElement>;
};

function FormInput<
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
  inputRef,
  ...other
}: FormInputProps<TFieldValues, TName>) {
  return (
    <Controller<TFieldValues, TName>
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <>
          <div
            className={cn(
              "ui-form-control ui-flex ui-flex-row ui-items-center ui-rounded-box ui-border ui-border-base-content/20",
              wrapperClassName,
              {
                "ui-border-error/60": fieldState.invalid,
                "ui-ps-3": startIcon,
                "ui-pe-3": endIcon,
                "ui-bg-base-content/10": other.disabled,
              },
            )}
          >
            {startIcon}
            <Input
              {...field}
              {...other}
              bordered={false}
              className={cn(className, "ui-transition-all", {
                "focus:!ui-outline-offset-1 focus:ui-outline-red-500":
                  fieldState.invalid,
              })}
              onChange={(event) => {
                field.onChange(
                  // eslint-disable-next-line no-nested-ternary -- 模板遗留问题，暂时忽略
                  other.type === "number"
                    ? event.target.value.length > 0
                      ? `${parseFloat(event.target.value)}`
                      : other.min
                    : event.target.value,
                );
              }}
              placeholder={fieldState.invalid ? " " : placeholder}
              ref={inputRef}
            />
            {endIcon}
          </div>
          {fieldState.invalid ? (
            <span
              className="ui-mt-1 ui-text-sm ui-text-error"
              data-cy="error-message"
            >
              {fieldState.error?.message}
            </span>
          ) : null}
        </>
      )}
    />
  );
}

export { FormInput };
