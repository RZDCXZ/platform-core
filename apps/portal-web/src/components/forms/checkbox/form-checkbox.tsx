import { ControllerProps, FieldValues, Path } from "react-hook-form";

import {
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormMessage,
} from "@/components/ui/form";

import {
  ControlledCheckbox,
  ControlledCheckboxProps,
} from "./controlled-checkbox";

interface FormControlledCheckboxProps<T extends FieldValues>
  extends Omit<ControlledCheckboxProps, "checked" | "onCheckedChange"> {
  name: Path<T>;
  control: ControllerProps<T>["control"];
  description?: string;
}

export function FormControlledCheckbox<T extends FieldValues>({
  name,
  control,
  label,
  description,
  ...props
}: FormControlledCheckboxProps<T>) {
  return (
    <FormField
      name={name}
      control={control}
      render={({ field }) => (
        <FormItem>
          <FormControl>
            <ControlledCheckbox
              label={label}
              className={props.className}
              checked={field.value}
              onCheckedChange={field.onChange}
              {...props}
            />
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
