import { Controller } from "react-hook-form";

import { cn } from "../../../helpers";

import type { HTMLAttributes, ReactNode } from "react";
import type {
  Control,
  FieldPath,
  FieldValues,
  PathValue,
} from "react-hook-form";

export type FormValueDisplayProps<
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
> = Omit<HTMLAttributes<HTMLDivElement>, "children"> & {
  control: Control<TFieldValues>;
  name: TName;
  formatter?: (value: PathValue<TFieldValues, TName>) => ReactNode;
  children?: (value: PathValue<TFieldValues, TName>) => ReactNode;
};

function FormValueDisplay<
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
>({
  control,
  name,
  className,
  formatter,
  children,
}: FormValueDisplayProps<TFieldValues, TName>) {
  return (
    <Controller<TFieldValues, TName>
      control={control}
      name={name}
      render={({ field, fieldState }) => {
        let content: ReactNode;

        if (children) {
          content = children(field.value);
        } else if (formatter) {
          content = formatter(field.value);
        } else {
          content = field.value;
        }
        return (
          <>
            <div className={cn("ui-px-3 ui-py-2", className)}>{content}</div>
            {fieldState.invalid ? (
              <span className="ui-mt-1 ui-text-sm ui-text-error">
                {fieldState.error?.message}
              </span>
            ) : null}
          </>
        );
      }}
    />
  );
}

export { FormValueDisplay };
