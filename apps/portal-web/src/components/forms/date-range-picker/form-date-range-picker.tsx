"use client";

import { Calendar, X } from "lucide-react";
import { useEffect, useState } from "react";
import {
  type ControllerProps,
  type FieldValues,
  type Path,
} from "react-hook-form";

import { DatePicker } from "@/components/date-picker/date-picker";
import {
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { cn } from "@/lib/utils";

interface DateRange {
  start?: Date | null;
  end?: Date | null;
}

interface FormDateRangePickerProps<T extends FieldValues> {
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

export function FormDateRangePicker<T extends FieldValues>({
  name,
  control,
  label,
  description,
  placeholder = { start: "开始日期", end: "结束日期" },
  classNames,
  ...props
}: FormDateRangePickerProps<T>) {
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
            <DateRangeInput
              value={field.value || { start: null, end: null }}
              onChange={field.onChange}
              placeholder={placeholder}
              classNames={classNames}
              {...props}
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

interface DateRangeInputProps {
  value: DateRange;
  onChange: (value: DateRange) => void;
  placeholder?: {
    start?: string;
    end?: string;
  };
  classNames?: string;
}

function DateRangeInput({
  value,
  onChange,
  placeholder = { start: "开始日期", end: "结束日期" },
  classNames,
}: DateRangeInputProps) {
  const [localValue, setLocalValue] = useState<DateRange>(
    () => {
      // 确保初始值是正确的 Date 对象
      const start = value?.start ? new Date(value.start) : null;
      const end = value?.end ? new Date(value.end) : null;
      return { start, end };
    }
  );

  useEffect(() => {
    // 当 value 改变时，确保转换为 Date 对象
    const start = value?.start ? new Date(value.start) : null;
    const end = value?.end ? new Date(value.end) : null;
    setLocalValue({ start, end });
  }, [value]);

  const handleStartDateChange = (date: Date | null) => {
    const newValue = { ...localValue, start: date };
    setLocalValue(newValue);
    onChange(newValue);
  };

  const handleEndDateChange = (date: Date | null) => {
    const newValue = { ...localValue, end: date };
    setLocalValue(newValue);
    onChange(newValue);
  };
  const handleClear = () => {
    const newValue = { start: null, end: null };
    setLocalValue(newValue);
    onChange(newValue);
  };

  const hasValue = localValue.start || localValue.end;
  return (
    <div className={cn("flex w-full items-center justify-between", classNames)}>
      <div className="flex items-center rounded-md h-[18px]">
        <DatePicker
          selected={localValue.start}
          onChange={handleStartDateChange}
          placeholderText={placeholder.start}
          dateFormat="yyyy-MM-dd HH:mm"
          timeFormat="HH:mm"
          showTimeSelect
          isClearable={false}
          maxDate={localValue.end || undefined}
          className="flex-1 appearance-none border-none bg-transparent p-0 text-xs shadow-none outline-none focus-visible:outline-none focus-visible:ring-0 w-[110px] h-[18px] pb-2"
        />
        <span className="text-foreground/40 mx-1 text-sm items-center h-full leading-[18px] ">-</span>
        <DatePicker
          selected={localValue.end}
          onChange={handleEndDateChange}
          placeholderText={placeholder.end}
          dateFormat="yyyy-MM-dd HH:mm"
          timeFormat="HH:mm"
          showTimeSelect
          isClearable={false}
          minDate={localValue.start || undefined}
          className="flex-1 appearance-none border-none bg-transparent p-0 text-xs shadow-none outline-none focus-visible:outline-none focus-visible:ring-0 w-[110px] h-[18px] pb-2"
        />
      </div>
      {hasValue ? (
        <div className="flex items-center rounded-full bg-foreground/5 " >
          <X
            className="text-muted-foreground h-4 w-4 flex-shrink-0 cursor-pointer"
            onClick={handleClear}
          />
        </div>
      ) : (
        <Calendar className="text-muted-foreground h-4 w-4 flex-shrink-0" />
      )}
    </div>
  );
}
