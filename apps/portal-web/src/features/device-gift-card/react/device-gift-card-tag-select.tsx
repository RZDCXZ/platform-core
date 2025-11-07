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

import { suggestDeviceGiftCardTags } from "../service";

type DeviceGiftCardTagSelectProps = Omit<ControlledComboboxProps, "options">;

export function DeviceGiftCardTagSelect({
  value,
  ...comboboxProps
}: DeviceGiftCardTagSelectProps) {
  const [suggestedTags, setSuggestedTags] = useState<string[]>([]);

  useEffect(() => {
    const fetchTags = async () => {
      try {
        const result = await suggestDeviceGiftCardTags();
        setSuggestedTags(result);
      } catch (error) {
        console.error("Failed to fetch suggested tags:", error);
        setSuggestedTags([]);
      }
    };

    fetchTags();
  }, []);

  const options = useMemo(() => {
    const currentTags = (Array.isArray(value) ? value : value ? [value] : [])
      .map(String)
      .filter((value) => !suggestedTags.includes(value));
    const allTags = Array.from(new Set([...currentTags, ...suggestedTags]));

    return allTags.map((tag) => ({
      label: tag,
      value: tag,
    }));
  }, [suggestedTags, value]);

  return (
    <ControlledCombobox
      value={value}
      options={options}
      multiple={true}
      createAble={true}
      searchAble={true}
      allowClear={true}
      placeholder="请输入，用回车来创建标签"
      {...comboboxProps}
    />
  );
}

interface FormDeviceGiftCardTagSelectProps<T extends FieldValues>
  extends Omit<DeviceGiftCardTagSelectProps, "value" | "onChange"> {
  name: Path<T>;
  control: ControllerProps<T>["control"];
  label?: string;
  description?: string;
}

export function FormDeviceGiftCardTagSelect<T extends FieldValues>({
  name,
  control,
  label,
  description,
  ...deviceGiftCardTagSelectProps
}: FormDeviceGiftCardTagSelectProps<T>) {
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
            <DeviceGiftCardTagSelect
              {...deviceGiftCardTagSelectProps}
              {...field}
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
