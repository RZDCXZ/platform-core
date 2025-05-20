import { type FieldValues, type Path, type Control } from "react-hook-form";

import {
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";

import { PasswordInput, type PasswordInputProps } from "./password-input";

interface FormPasswordInputProps<T extends FieldValues>
  extends Omit<PasswordInputProps, "value" | "onChange"> {
  name: Path<T>;
  control: Control<T>;
  label?: string;
  description?: string;
}

export function FormPasswordInput<T extends FieldValues>({
  name,
  control,
  label,
  description,
  ...passwordInputProps
}: FormPasswordInputProps<T>) {
  return (
    <FormField
      name={name}
      control={control}
      render={({ field }) => (
        <FormItem>
          {label ? <FormLabel>{label}</FormLabel> : null}
          <FormControl>
            <PasswordInput {...passwordInputProps} {...field} />
          </FormControl>
          {description ? (
            <FormDescription>{description}</FormDescription>
          ) : null}
          <FormMessage />
        </FormItem>
      )}
    />
  );
}
