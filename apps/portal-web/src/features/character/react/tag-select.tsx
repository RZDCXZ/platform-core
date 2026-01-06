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
import type { Tag } from "@/features/tag";
import { ListTagsQuery, listTags } from "@/features/tag";

interface TagSelectProps extends Omit<ControlledComboboxProps, "options"> {
  query?: ListTagsQuery; // 查询条件
}

export function TagSelect({ query, ...comboboxProps }: TagSelectProps) {
  const [tags, setTags] = useState<Tag[]>([]);

  useEffect(() => {
    const fetchTags = async () => {
      try {
        const result = await listTags({ limit: 1000, ...query });
        setTags(result.result);
      } catch (error) {
        console.error("Failed to fetch tags:", error);
        setTags([]);
      }
    };

    fetchTags();
  }, [query]);

  const options = useMemo(
    () =>
      tags.map((tag) => ({
        label: tag.name,
        value: tag.id,
      })),
    [tags],
  );

  return <ControlledCombobox {...comboboxProps} options={options} />;
}

interface FormTagSelectProps<T extends FieldValues>
  extends Omit<TagSelectProps, "value" | "onChange"> {
  name: Path<T>;
  control: ControllerProps<T>["control"];
  label?: string;
  description?: string;
}

export function FormTagSelect<T extends FieldValues>({
  name,
  control,
  label,
  description,
  ...tagSelectProps
}: FormTagSelectProps<T>) {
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
            <TagSelect {...tagSelectProps} {...field} />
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
