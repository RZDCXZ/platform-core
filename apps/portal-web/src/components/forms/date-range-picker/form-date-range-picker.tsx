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
  ControlledDateRangePicker,
  type ControlledDateRangePickerProps,
} from "./controlled-date-range-picker";

interface FormDateRangePickerProps<T extends FieldValues>
  extends Omit<ControlledDateRangePickerProps, "value" | "onChange"> {
  name: Path<T>;
  control: ControllerProps<T>["control"];
  label?: string;
  description?: string;
}

export function FormDateRangePicker<T extends FieldValues>({
  name,
  control,
  label,
  description,
  ...dateRangePickerProps
}: FormDateRangePickerProps<T>) {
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
            <ControlledDateRangePicker
              {...dateRangePickerProps}
              value={field.value}
              onChange={field.onChange}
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
