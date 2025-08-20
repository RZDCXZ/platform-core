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
  ControlledDateTimePicker,
  type ControlledDateTimePickerProps,
} from "./controlled-date-time-picker";

interface FormDateTimePickerProps<T extends FieldValues>
  extends Omit<ControlledDateTimePickerProps, "value" | "onChange"> {
  name: Path<T>;
  control: ControllerProps<T>["control"];
  label?: string;
  description?: string;
}

export function FormDateTimePicker<T extends FieldValues>({
  name,
  control,
  label,
  description,
  ...dateTimePickerProps
}: FormDateTimePickerProps<T>) {
  return (
    <FormField
      name={name}
      control={control}
      render={({ field }) => (
        <FormItem className="gap-0">
          {label ? (
            <FormLabel className="text-foreground/60 text-sm font-normal leading-5 mb-2">
              {label}
            </FormLabel>
          ) : null}
          <FormControl>
            <ControlledDateTimePicker {...dateTimePickerProps} {...field} />
          </FormControl>
          {description ? (
            <FormDescription className="mt-2">{description}</FormDescription>
          ) : null}
          <FormMessage className="mt-2" />
        </FormItem>
      )}
    />
  );
}
