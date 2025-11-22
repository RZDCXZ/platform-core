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

type DeviceGiftCardTagSelectProps = Omit<ControlledComboboxProps, "options"> & {
  tags?: string[];
};

export function DeviceGiftCardTagSelect({
  value,
  tags,
  ...comboboxProps
}: DeviceGiftCardTagSelectProps) {
  const [suggestedTags, setSuggestedTags] = useState<string[]>([]);

  useEffect(() => {
    // 如果传入了 tags 属性，就不调用接口
    if (tags !== undefined) {
      return;
    }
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
  }, [tags]);

  const options = useMemo(() => {
    // 使用传入的 tags 或从接口获取的 suggestedTags
    const baseTags = tags || suggestedTags;

    const currentTags = (Array.isArray(value) ? value : value ? [value] : [])
      .map(String)
      .filter((value) => !baseTags.includes(value));
    const allTags = Array.from(new Set([...currentTags, ...baseTags]));

    return allTags.map((tag) => ({
      label: tag,
      value: tag,
    }));
  }, [tags, suggestedTags, value]);

  return (
    <ControlledCombobox
      value={value}
      options={options}
      multiple={true}
      createAble={true}
      searchAble={true}
      allowClear={true}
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
