import type { Control, FieldPath, FieldValues } from "react-hook-form";
import { Controller } from "react-hook-form";

import { cn } from "../../../helpers";
import { ColorPicker, type ColorPickerProps } from "../../color-picker";

export type FormColorPickerProps<
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
> = Omit<ColorPickerProps, "name"> & {
  control: Control<TFieldValues>;
  name: TName;
  wrapperClassName?: string;
};

function FormColorPicker<
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
>({
  control,
  name,
  className,
  wrapperClassName,
  ...other
}: FormColorPickerProps<TFieldValues, TName>) {
  return (
    <Controller<TFieldValues, TName>
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <>
          <div
            className={cn(
              "ui-form-control",
              wrapperClassName,
            )}
          >
            <ColorPicker
              {...field}
              {...other}
              className={cn(className, "ui-transition-all", {
                "focus:!ui-outline-offset-1 focus:ui-outline-red-500":
                  fieldState.invalid,
              })}
              onChange={(value) => {
                field.onChange(value);
              }}
            />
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

export { FormColorPicker }; 