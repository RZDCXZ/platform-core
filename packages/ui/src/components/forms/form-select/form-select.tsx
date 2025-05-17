import { Controller } from "react-hook-form";

import { cn } from "../../../helpers";
import Select from "../../select/select";

import type { SelectOption, SelectProps } from "../../select/select";
import type { ReactNode } from "react";
import type { Control, FieldPath, FieldValues } from "react-hook-form";

type FormSelectProps<
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
> = Omit<SelectProps, "name" | "ref" | "options"> & {
  control: Control<TFieldValues>;
  name: TName;
  startIcon?: ReactNode;
  endIcon?: ReactNode;
  onlyNumbers?: boolean;
  canCreate?: boolean;
  placeholder?: string;
  options: SelectOption[];
};

function FormSelect<
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
>({
  control,
  name,
  placeholder,
  className,
  startIcon,
  options,
  endIcon,
  onChange,
  onlyNumbers,
  canCreate,
  ...other
}: FormSelectProps<TFieldValues, TName>) {
  return (
    <Controller<TFieldValues, TName>
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <div className="w-full">
          <div
            className={cn(
              "ui-form-control ui-flex ui-flex-row ui-items-center",
              {
                "ui-border-error/60": fieldState.invalid,
              },
            )}
            data-cy="partner-select"
          >
            {startIcon}
            <Select
              {...field}
              {...other}
              canCreate={canCreate}
              className={cn(className, "ui-grow ui-transition-all", {
                invalid: fieldState.invalid,
              })}
              onChange={(change) => {
                field.onChange(change);
                if (onChange) {
                  onChange(change);
                }
              }}
              onlyNumbers={onlyNumbers}
              options={options}
              placeholder={placeholder}
              value={other.value || field.value}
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
        </div>
      )}
    />
  );
}

export { FormSelect };
