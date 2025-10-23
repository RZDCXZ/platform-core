"use client";

import { useMemo } from "react";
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

import { materialTypeOptions } from "../dto";

type TypeSelectProps = Omit<ControlledComboboxProps, "options">;

export function TypeSelect({ ...comboboxProps }: TypeSelectProps) {
  const options = useMemo(
    () =>
      materialTypeOptions.map((item) => ({
        label: item.label,
        value: item.value,
      })),
    [],
  );

  return <ControlledCombobox {...comboboxProps} options={options} />;
}

interface FormTypeSelectProps<T extends FieldValues>
  extends Omit<TypeSelectProps, "value" | "onChange"> {
  name: Path<T>;
  control: ControllerProps<T>["control"];
  label?: string;
  description?: string;
}

export function FormTypeSelect<T extends FieldValues>({
  name,
  control,
  label,
  description,
  ...typeSelectProps
}: FormTypeSelectProps<T>) {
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
            <TypeSelect {...typeSelectProps} {...field} />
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
