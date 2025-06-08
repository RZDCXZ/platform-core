import { ColorPicker, type ColorPickerProps } from "@/components/color-picker";
import {
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";

import type { ControllerProps, FieldValues, Path } from "react-hook-form";

export interface FormColorPickerProps<T extends FieldValues>
  extends Omit<ColorPickerProps, "name"> {
  control: ControllerProps<T>["control"];
  name: Path<T>;
  label?: string;
  description?: string;
}

export function FormColorPicker<T extends FieldValues>({
  name,
  control,
  label,
  description,
  ...colorPickerProps
}: FormColorPickerProps<T>) {
  return (
    <FormField
      control={control}
      name={name}
      render={({ field }) => (
        <FormItem>
          {label ? (
            <FormLabel className="text-foreground/60 text-sm font-normal leading-5">
              {label}
            </FormLabel>
          ) : null}
          <FormControl>
            <ColorPicker {...field} {...colorPickerProps} />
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
