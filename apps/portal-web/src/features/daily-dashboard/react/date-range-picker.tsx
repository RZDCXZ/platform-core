"use client";

import {
  ControlledDateRangePicker,
  ControlledDateRangePickerProps,
} from "@/components/forms/date-range-picker";
import { searchFormInputClassName } from "@/components/forms/input/class";
import { cn } from "@/lib/utils";

interface DateRangePickerProps
  extends Pick<ControlledDateRangePickerProps, "value" | "onChange"> {
  className?: string;
  label?: string;
}

export function DateRangePicker({
  value,
  onChange,
  className,
  label = "统计时间",
}: DateRangePickerProps) {
  return (
    <div
      className={cn(
        "border-border flex h-8 w-[400px] cursor-pointer items-center gap-3 rounded-lg border-[1px] px-3 py-[7px] text-xs",
        className,
      )}
    >
      <div className="text-foreground/60 shrink-0 truncate text-xs leading-[18px]">
        {label}
      </div>
      <div className="bg-separator mt-[1px] h-4 w-[0.5px]" />
      <div className="w-full">
        <ControlledDateRangePicker
          value={value}
          onChange={onChange}
          showTime
          classNames={searchFormInputClassName}
        />
      </div>
    </div>
  );
}
