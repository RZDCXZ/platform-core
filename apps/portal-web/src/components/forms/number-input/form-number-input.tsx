import { type FieldValues, type Path, type Control } from "react-hook-form";

import {
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";

import { NumberInput } from "./number-input";

interface FormNumberInputProps<T extends FieldValues>
  extends Omit<React.ComponentProps<typeof NumberInput>, "value" | "onChange"> {
  name: Path<T>;
  control: Control<T>;
  label?: string;
  description?: string;
}

export function FormNumberInput<T extends FieldValues>({
  name,
  control,
  label,
  description,
  ...numberInputProps
}: FormNumberInputProps<T>) {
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
            <NumberInput {...numberInputProps} {...field} />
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
