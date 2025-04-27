import type { Control, FieldPath, FieldValues } from "react-hook-form";
import { Controller } from "react-hook-form";

import type { RadioProps } from "../../radio/index";
import { Toggle } from "../../toggle/index";

export type FormToggleProps<
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
> = Omit<RadioProps, "name"> & {
  control: Control<TFieldValues>;
  name: TName;
};

function FormToggle<
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
>({
  control,
  name,
  className,
  ...other
}: FormToggleProps<TFieldValues, TName>) {
  return (
    <Controller<TFieldValues, TName>
      control={control}
      name={name}
      render={({ field }) => (
        <Toggle
          {...field}
          {...other}
          checked={field.value}
          className={className}
        />
      )}
    />
  );
}

export { FormToggle };
