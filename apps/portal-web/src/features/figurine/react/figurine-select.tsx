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

import { listFigurines } from "../service";

import type { ListFigurinesQuery, Figurine } from "../types";

interface FigurineSelectProps extends Omit<ControlledComboboxProps, "options"> {
  query?: ListFigurinesQuery; // 查询条件
}

export function FigurineSelect({
  query,
  ...comboboxProps
}: FigurineSelectProps) {
  const [figurines, setFigurines] = useState<Figurine[]>([]);

  useEffect(() => {
    const fetchFigurines = async () => {
      try {
        const result = await listFigurines({ limit: 1000, ...query });
        setFigurines(result.result);
      } catch (error) {
        console.error("Failed to fetch figurines:", error);
        setFigurines([]);
      }
    };

    fetchFigurines();
  }, [query]);

  const options = useMemo(
    () =>
      figurines.map((figurine) => ({
        label: `${figurine.name || ""} (${figurine.id})`,
        value: figurine.id,
      })),
    [figurines],
  );

  // 自定义渲染选项
  const renderOption = (option: { label: string; value: string | number }) => {
    const match = option.label.match(/^(.+?)\s+\((.+)\)$/);
    if (match) {
      const [, name, id] = match;
      return (
        <span className="flex min-w-0 flex-1 items-center gap-1 text-left">
          <span className="truncate">{name}</span>
          <span className="text-muted-foreground flex-shrink-0 whitespace-nowrap">
            ({id})
          </span>
        </span>
      );
    }
    return <span className="flex-1 truncate text-left">{option.label}</span>;
  };

  // 自定义渲染选中值
  const renderValue = (value: string | number) => {
    const option = options.find((opt) => opt.value === value);
    if (!option) return String(value);

    const match = option.label.match(/^(.+?)\s+\((.+)\)$/);
    if (match) {
      const [, name, id] = match;
      return (
        <span className="inline-flex w-full min-w-0 items-center gap-1">
          <span className="min-w-0 truncate">{name}</span>
          <span className="text-muted-foreground flex-shrink-0">({id})</span>
        </span>
      );
    }
    return option.label;
  };

  return (
    <ControlledCombobox
      {...comboboxProps}
      options={options}
      renderOption={renderOption}
      renderValue={renderValue}
      searchAble
    />
  );
}

interface FormFigurineSelectProps<T extends FieldValues>
  extends Omit<FigurineSelectProps, "value" | "onChange"> {
  name: Path<T>;
  control: ControllerProps<T>["control"];
  label?: string;
  description?: string;
}

export function FormFigurineSelect<T extends FieldValues>({
  name,
  control,
  label,
  description,
  ...figurineSelectProps
}: FormFigurineSelectProps<T>) {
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
            <FigurineSelect {...figurineSelectProps} {...field} />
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
