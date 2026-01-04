"use client";

import { Clock9 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import {
  type ControllerProps,
  type FieldValues,
  type Path,
} from "react-hook-form";

import {
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

interface TimeRange {
  start?: string;
  end?: string;
}

interface FormTimeRangePickerProps<T extends FieldValues> {
  name: Path<T>;
  control: ControllerProps<T>["control"];
  label?: string;
  description?: string;
  placeholder?: {
    start?: string;
    end?: string;
  };
  classNames?: string;
}

export function FormTimeRangePicker<T extends FieldValues>({
  name,
  control,
  label,
  description,
  placeholder = { start: "开始时间", end: "结束时间" },
  classNames,
}: FormTimeRangePickerProps<T>) {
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
            <TimeRangeInput
              value={field.value || { start: "", end: "" }}
              onChange={field.onChange}
              placeholder={placeholder}
              classNames={classNames}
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

interface TimeRangeInputProps {
  value: TimeRange;
  onChange: (value: TimeRange) => void;
  placeholder?: {
    start?: string;
    end?: string;
  };
  classNames?: string;
}

function TimeRangeInput({
  value,
  onChange,
  placeholder = { start: "开始时间", end: "结束时间" },
  classNames,
}: TimeRangeInputProps) {
  const [localValue, setLocalValue] = useState<TimeRange>(
    value || { start: "", end: "" },
  );
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setLocalValue(value || { start: "", end: "" });
  }, [value]);

  const handleStartTimeChange = (newStart: string) => {
    const newValue = { ...localValue, start: newStart };
    setLocalValue(newValue);
    // 实时更新到表单
    onChange(newValue);
  };

  const handleEndTimeChange = (newEnd: string) => {
    const newValue = { ...localValue, end: newEnd };
    setLocalValue(newValue);
    // 实时更新到表单
    onChange(newValue);
  };

  return (
    <div
      ref={containerRef}
      className={cn("flex w-full items-center justify-between", classNames)}
    >
      <div className="flex items-center">
        <Input
          type="time"
          value={localValue.start || ""}
          onChange={(e) => handleStartTimeChange(e.target.value)}
          className="h-[18px] flex-1 appearance-none border-none bg-transparent p-0 text-center text-sm shadow-none outline-none focus-visible:outline-none focus-visible:ring-0 [&::-webkit-calendar-picker-indicator]:hidden [&::-webkit-calendar-picker-indicator]:appearance-none"
          placeholder={placeholder.start}
        />
        <span className="text-muted-foreground mx-2 text-sm">-</span>
        <Input
          type="time"
          value={localValue.end || ""}
          onChange={(e) => handleEndTimeChange(e.target.value)}
          className="text-center！ h-[18px] flex-1 appearance-none border-none bg-transparent p-0 text-sm shadow-none outline-none focus-visible:outline-none focus-visible:ring-0 [&::-webkit-calendar-picker-indicator]:hidden [&::-webkit-calendar-picker-indicator]:appearance-none"
          placeholder={placeholder.end}
        />
      </div>
      <Clock9 className="text-muted-foreground h-4 w-4 flex-shrink-0" />
    </div>
  );
}
