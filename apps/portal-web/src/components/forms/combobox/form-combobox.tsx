import {
  type ControllerProps,
  type FieldValues,
  type Path,
} from "react-hook-form";

import {
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";

import {
  ControlledCombobox,
  type ControlledComboboxProps,
} from "./controlled-combobox";

interface FormComboboxProps<T extends FieldValues>
  extends Omit<ControlledComboboxProps, "value" | "onChange"> {
  name: Path<T>;
  control: ControllerProps<T>["control"];
  label?: string;
  description?: string;
}

export function FormCombobox<T extends FieldValues>({
  name,
  control,
  label,
  description,
  ...comboboxProps
}: FormComboboxProps<T>) {
  return (
    <FormField
      name={name}
      control={control}
      render={({ field }) => (
        <FormItem>
          {label ? (
            <FormLabel className="text-foreground/60 text-sm font-normal">
              {label}
            </FormLabel>
          ) : null}
          <FormControl>
            {field.disabled ? (
              <div>
                {comboboxProps.options.find(
                  (option) => option.value === field.value,
                )?.label || "--"}
              </div>
            ) : (
              <ControlledCombobox {...comboboxProps} {...field} />
            )}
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
