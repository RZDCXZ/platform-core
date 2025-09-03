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

import { listLabels } from "../service";

import type { ListLabelQuery, Label } from "../type";

interface LabelSelectProps extends Omit<ControlledComboboxProps, "options"> {
  query?: ListLabelQuery; // 查询条件
}

export function LabelSelect({ query, ...comboboxProps }: LabelSelectProps) {
  const [labels, setLabels] = useState<Label[]>([]);

  useEffect(() => {
    const fetchLabels = async () => {
      try {
        const result = await listLabels({
          limit: 1000,
          sort: "-createAt", // 按创建时间从近到远排序
          ...query,
        });
        setLabels(result.result);
      } catch (error) {
        console.error("Failed to fetch labels:", error);
        setLabels([]);
      }
    };

    fetchLabels();
  }, [query]);

  const options = useMemo(
    () =>
      labels.map((label) => ({
        label: label.name,
        value: label.id,
        color: label.color,
      })),
    [labels],
  );

  return <ControlledCombobox {...comboboxProps} options={options} />;
}

interface FormLabelSelectProps<T extends FieldValues>
  extends Omit<LabelSelectProps, "value" | "onChange"> {
  name: Path<T>;
  control: ControllerProps<T>["control"];
  label?: string;
  description?: string;
}

export function FormLabelSelect<T extends FieldValues>({
  name,
  control,
  label,
  description,
  ...labelSelectProps
}: FormLabelSelectProps<T>) {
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
            <LabelSelect {...labelSelectProps} {...field} />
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
