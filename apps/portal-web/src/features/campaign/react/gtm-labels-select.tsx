"use client";

import { useEffect, useMemo, useState } from "react";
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

import { suggestGtmLabels } from "../service";

type GtmLabelsSelectProps = Omit<ControlledComboboxProps, "options"> & {
  createAble?: boolean;
};

export function GtmLabelsSelect({
  value,
  createAble = true,
  placeholder = createAble ? "请输入，用回车来创建标签" : "请选择",
  ...comboboxProps
}: GtmLabelsSelectProps) {
  const [suggestedLabels, setSuggestedLabels] = useState<string[]>([]);

  useEffect(() => {
    const fetchLabels = async () => {
      try {
        const result = await suggestGtmLabels();
        setSuggestedLabels(result);
      } catch (error) {
        console.error("Failed to fetch suggested GTM labels:", error);
        setSuggestedLabels([]);
      }
    };

    fetchLabels();
  }, []);

  const options = useMemo(() => {
    const currentLabels = (Array.isArray(value) ? value : value ? [value] : [])
      .map(String)
      .filter((value) => !suggestedLabels.includes(value));
    const allLabels = Array.from(
      new Set([...currentLabels, ...suggestedLabels]),
    );

    return allLabels.map((label) => ({
      label: label,
      value: label,
    }));
  }, [suggestedLabels, value]);

  return (
    <ControlledCombobox
      {...comboboxProps}
      value={value}
      options={options}
      multiple={true}
      createAble={createAble}
      searchAble={true}
      allowClear={true}
      placeholder={placeholder}
    />
  );
}

interface FormGtmLabelsSelectProps<T extends FieldValues>
  extends Omit<GtmLabelsSelectProps, "value" | "onChange"> {
  name: Path<T>;
  control: ControllerProps<T>["control"];
  label?: string;
  description?: string;
}

export function FormGtmLabelsSelect<T extends FieldValues>({
  name,
  control,
  label,
  description,
  ...gtmLabelsSelectProps
}: FormGtmLabelsSelectProps<T>) {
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
            <GtmLabelsSelect {...gtmLabelsSelectProps} {...field} />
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
