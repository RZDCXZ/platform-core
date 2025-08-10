"use client";

import {
  type ControllerProps,
  type FieldValues,
  type Path,
} from "react-hook-form";

import {
  ControlledCombobox,
  type ControlledComboboxProps,
} from "@/components/forms/combobox/controlled-combobox";
import {
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";

import { SHELF_STATUS_OPTIONS } from "./const";

type ShelfStatusSelectProps = Omit<ControlledComboboxProps, "options">;

export function ShelfStatusSelect({
  ...comboboxProps
}: ShelfStatusSelectProps) {
  return (
    <ControlledCombobox {...comboboxProps} options={SHELF_STATUS_OPTIONS} />
  );
}

interface FormShelfStatusSelectProps<T extends FieldValues>
  extends Omit<ShelfStatusSelectProps, "value" | "onChange"> {
  name: Path<T>;
  control: ControllerProps<T>["control"];
  label?: string;
  description?: string;
}

export function FormShelfStatusSelect<T extends FieldValues>({
  name,
  control,
  label,
  description,
  placeholder = "上下架状态",
  ...shelfStatusSelectProps
}: FormShelfStatusSelectProps<T>) {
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
            <ShelfStatusSelect
              {...shelfStatusSelectProps}
              {...field}
              placeholder={placeholder}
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
