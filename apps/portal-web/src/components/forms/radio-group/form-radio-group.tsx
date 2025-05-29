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
  ControlledRadioGroup,
  type ControlledRadioGroupProps,
} from "./controlled-radio-group";

interface FormControlledRadioGroupProps<T extends FieldValues>
  extends Omit<ControlledRadioGroupProps, "value" | "onChange"> {
  name: Path<T>;
  control: ControllerProps<T>["control"];
  label?: string;
  description?: string;
}

export function FormRadioGroup<T extends FieldValues>({
  name,
  control,
  label,
  description,
  ...radioProps
}: FormControlledRadioGroupProps<T>) {
  return (
    <FormField
      name={name}
      control={control}
      render={({ field }) => (
        <FormItem className="flex items-center gap-3">
          {label ? (
            <FormLabel className="text-foreground/60 text-sm font-normal leading-5">
              {label}
            </FormLabel>
          ) : null}
          <FormControl>
            <ControlledRadioGroup
              {...radioProps}
              {...field}
              onValueChange={field.onChange}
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
