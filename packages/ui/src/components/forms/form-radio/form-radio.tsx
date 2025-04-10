import type { Control, FieldPath, FieldValues } from "react-hook-form";
import { Controller } from "react-hook-form";


import { type RadioProps } from "../../radio/index";
import { Radio } from "../../radio/index";

type FormRadioProps<
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
> = Omit<RadioProps, "name"> & {
  control: Control<TFieldValues>;
  name: TName;
};

function FormRadio<
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
>({
  control,
  name,
  className,
  value,
  ...other
}: FormRadioProps<TFieldValues, TName>) {
  return (
    <Controller<TFieldValues, TName>
      control={control}
      name={name}
      render={({ field }) => (
        <Radio
          {...field}
          {...other}
          checked={field.value === value}
          className={className}
          onChange={() => {
            field.onChange(value);
          }}
        />
      )}
    />
  );
}

export { FormRadio };
