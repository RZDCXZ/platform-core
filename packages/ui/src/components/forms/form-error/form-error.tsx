import { Controller } from "react-hook-form";

import { cn } from "../../../helpers";

import type { Control, FieldPath, FieldValues } from "react-hook-form";

export interface FormErrorProps<
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
> {
  control: Control<TFieldValues>;
  name: TName;
  className?: string;
}

function FormError<
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
>({ control, name, className }: FormErrorProps<TFieldValues, TName>) {
  return (
    <Controller<TFieldValues, TName>
      control={control}
      name={name}
      render={({ fieldState: { error } }) => (
        <>
          {error?.message ? (
            <span className={cn("ui-text-sm ui-text-error", className)}>
              {error.message.toString()}
            </span>
          ) : null}
        </>
      )}
    />
  );
}

export { FormError };
