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

import { suggestGeneralCampaignGtmLabels } from "../service";

type GCGtmLabelsSelectProps = Omit<ControlledComboboxProps, "options"> & {
  createAble?: boolean;
  suggestedLabels?: string[];
};

export function GCGtmLabelsSelect({
  value,
  createAble = true,
  suggestedLabels: externalLabels,
  placeholder = createAble ? "请输入，用回车来创建标签" : "请选择",
  ...comboboxProps
}: GCGtmLabelsSelectProps) {
  const [internalLabels, setInternalLabels] = useState<string[]>([]);

  useEffect(() => {
    if (externalLabels) return;
    const fetchLabels = async () => {
      try {
        const result = await suggestGeneralCampaignGtmLabels();
        setInternalLabels(result);
      } catch (error) {
        console.error("Failed to fetch suggested GTM labels:", error);
        setInternalLabels([]);
      }
    };

    fetchLabels();
  }, [externalLabels]);

  const options = useMemo(() => {
    const baseLabels = externalLabels ?? internalLabels;
    const currentLabels = (Array.isArray(value) ? value : value ? [value] : [])
      .map(String)
      .filter((value) => !baseLabels.includes(value));
    const allLabels = Array.from(new Set([...currentLabels, ...baseLabels]));

    return allLabels.map((label) => ({
      label: label,
      value: label,
    }));
  }, [internalLabels, externalLabels, value]);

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

interface FormGCGtmLabelsSelectProps<T extends FieldValues>
  extends Omit<GCGtmLabelsSelectProps, "value" | "onChange"> {
  name: Path<T>;
  control: ControllerProps<T>["control"];
  label?: string;
  description?: string;
}

export function FormGCGtmLabelsSelect<T extends FieldValues>({
  name,
  control,
  label,
  description,
  ...gtmLabelsSelectProps
}: FormGCGtmLabelsSelectProps<T>) {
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
            <GCGtmLabelsSelect {...gtmLabelsSelectProps} {...field} />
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
