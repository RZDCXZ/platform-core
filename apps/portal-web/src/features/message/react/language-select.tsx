"use client";

import iso6391 from "iso-639-1";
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

type LanguageSelectProps = Omit<ControlledComboboxProps, "options">

export function LanguageSelect({ ...comboboxProps }: LanguageSelectProps) {
  // Generate language options using iso-639-1
  const options = useMemo(
    () =>
      iso6391.getAllCodes().map((code) => ({
        value: code,
        label: iso6391.getNativeName(code),
      })),
    [],
  );

  return <ControlledCombobox {...comboboxProps} options={options} />;
}

interface FormLanguageSelectProps<T extends FieldValues>
  extends Omit<LanguageSelectProps, "value" | "onChange"> {
  name: Path<T>;
  control: ControllerProps<T>["control"];
  label?: string;
  description?: string;
}

export function FormLanguageSelect<T extends FieldValues>({
  name,
  control,
  label = "语言",
  description,
  ...languageSelectProps
}: FormLanguageSelectProps<T>) {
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
            <LanguageSelect {...languageSelectProps} {...field} />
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
