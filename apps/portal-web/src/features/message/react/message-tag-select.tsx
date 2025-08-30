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

import { suggestMessageTags } from "../service";

interface MessageTagSelectProps
  extends Omit<ControlledComboboxProps, "options"> {
  projectId?: string; // 项目ID，用于获取标签建议
}

export function MessageTagSelect({
  projectId,
  value,
  ...comboboxProps
}: MessageTagSelectProps) {
  const [suggestedTags, setSuggestedTags] = useState<string[]>([]);

  useEffect(() => {
    const fetchTags = async () => {
      if (!projectId) {
        setSuggestedTags([]);
        return;
      }

      try {
        const result = await suggestMessageTags(projectId);
        setSuggestedTags(result);
      } catch (error) {
        console.error("Failed to fetch suggested tags:", error);
        setSuggestedTags([]);
      }
    };

    fetchTags();
  }, [projectId]);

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
      {...comboboxProps}
      value={value}
      options={options}
      multiple={true}
      createAble={true}
      searchAble={true}
      allowClear={true}
      placeholder="请输入，用回车来创建标签"
    />
  );
}

interface FormMessageTagSelectProps<T extends FieldValues>
  extends Omit<MessageTagSelectProps, "value" | "onChange"> {
  name: Path<T>;
  control: ControllerProps<T>["control"];
  label?: string;
  description?: string;
}

export function FormMessageTagSelect<T extends FieldValues>({
  name,
  control,
  label,
  description,
  ...messageTagSelectProps
}: FormMessageTagSelectProps<T>) {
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
            <MessageTagSelect {...messageTagSelectProps} {...field} />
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
