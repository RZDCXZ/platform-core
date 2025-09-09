"use client";

import { ControllerProps, FieldValues, Path } from "react-hook-form";

import { FormControl, FormField, FormItem } from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";

interface LanguageSelectorProps {
  value: string;
  onChange: (value: string) => void;
  triggerClassName?: string;
  contentClassName?: string;
}

export function LanguageSelector({
  value,
  onChange,
  triggerClassName,
  contentClassName,
}: LanguageSelectorProps) {
  const options = [
    { label: "中文", value: "zh" },
    { label: "English", value: "en" },
  ];
  return (
    <Select defaultValue="zh" value={value} onValueChange={onChange}>
      <SelectTrigger
        className={cn(
          "focus-visible:border-border h-7 w-[120px] rounded-lg focus-visible:ring-0",
          triggerClassName,
        )}
      >
        <SelectValue />
      </SelectTrigger>
      <SelectContent className={contentClassName}>
        <SelectGroup>
          {options.map((opt) => (
            <SelectItem key={opt.value} value={opt.value}>
              {opt.label}
            </SelectItem>
          ))}
        </SelectGroup>
      </SelectContent>
    </Select>
  );
}

interface FormLanguageSelectorProps<T extends FieldValues>
  extends Omit<LanguageSelectorProps, "value" | "onChange"> {
  name: Path<T>;
  control: ControllerProps<T>["control"];
}

export function FormLanguageSelector<T extends FieldValues>({
  name,
  control,
  ...rest
}: FormLanguageSelectorProps<T>) {
  return (
    <FormField
      name={name}
      control={control}
      render={({ field }) => (
        <FormItem>
          <FormControl>
            <LanguageSelector
              value={field.value}
              onChange={field.onChange}
              {...rest}
            />
          </FormControl>
        </FormItem>
      )}
    />
  );
}
