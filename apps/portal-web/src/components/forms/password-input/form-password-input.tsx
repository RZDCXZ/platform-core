import { type Control, type FieldValues, type Path } from "react-hook-form";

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
          {label ? (
            <FormLabel className="text-foreground/60 text-sm font-normal leading-5">
              {label}
            </FormLabel>
          ) : null}
          <FormControl>
            <PasswordInput {...field} {...passwordInputProps} />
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
