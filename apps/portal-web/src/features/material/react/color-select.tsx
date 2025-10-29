"use client";

import { useMemo } from "react";
import {
  type ControllerProps,
  type FieldValues,
  type Path,
} from "react-hook-form";

import {
  ControlledCombobox,
  type ControlledComboboxOption,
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
import { cn } from "@/lib/utils";

import { colorOptions, toColorName, toColorValue } from "../dto";
import { MaterialColor } from "../type";

// 导出颜色显示组件
export const renderColorDisplay = (
  color: string | number | null | undefined,
) => {
  if (!color) {
    return <span className="text-muted-foreground">-</span>;
  }
  const colorCode = String(color);
  return (
    <div className="flex items-center gap-2">
      <div
        className={cn("size-4 flex-shrink-0 rounded-sm", {
          "hidden": !toColorValue(colorCode as MaterialColor),
        })}
        style={{
          background: toColorValue(colorCode as MaterialColor),
          border:
            colorCode === "W"
              ? "1px solid rgba(30,35,40,0.2)"
              : undefined,
        }}
      />
      <span className="text-sm">{toColorName(colorCode as MaterialColor)}</span>
    </div>
  );
};

// 导出颜色选项渲染函数
export const renderColorOption = (option: ControlledComboboxOption) => (
  <div className="flex items-center gap-1">
    <div
      className={cn("size-4 flex-shrink-0 rounded-sm", {
        "hidden": !option.color,
      })}
      style={{
        background: option.color,
        border:
          option.value === "W"
            ? "1px solid rgba(30,35,40,0.2)"
            : undefined,
      }}
    />
    <span className="text-sm">{option.label}</span>
  </div>
);

type ColorSelectProps = Omit<ControlledComboboxProps, "options">;

export function ColorSelect({
  placeholder = "请选择颜色",
  ...comboboxProps
}: ColorSelectProps) {
  const options = useMemo(
    () =>
      colorOptions.map((item) => ({
        label: item.label,
        value: item.value,
        color: item.color,
      })),
    [],
  );

  return (
    <ControlledCombobox
      placeholder={placeholder}
      {...comboboxProps}
      options={options}
      renderOption={renderColorOption}
      renderValue={renderColorDisplay}
    />
  );
}

interface FormColorSelectProps<T extends FieldValues>
  extends Omit<ColorSelectProps, "value" | "onChange"> {
  name: Path<T>;
  control: ControllerProps<T>["control"];
  label?: string;
  description?: string;
}

export function FormColorSelect<T extends FieldValues>({
  name,
  control,
  label,
  description,
  ...colorSelectProps
}: FormColorSelectProps<T>) {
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
            <ColorSelect {...colorSelectProps} {...field} />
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
