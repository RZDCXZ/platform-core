import { useMemo } from "react";

import { ControlledDatePicker } from "@/components/forms/date-picker/controlled-date-picker";
import type { ControlledDatePickerProps } from "@/components/forms/date-picker/controlled-date-picker";
import dayjs from "@/dayjs-config";

// 基准日期选项类型
type BaseDateOption =
  | "year" // 当年1月1日
  | "month" // 当月1号
  | "quarter" // 当季度第一天
  | Date; // 具体日期

export interface WeekPickerProps
  extends Omit<ControlledDatePickerProps, "showTime"> {
  // 基准日期（用于计算周次），默认 "year"
  baseDate?: BaseDateOption;
  // 结果格式化函数（date: 选中的日期，weeks: 从baseDate计算的周数）
  weekFormat?: (date: Date, weeks: number) => string;
  minDate?: Date;
  maxDate?: Date;
}

// 计算基准日期
function calculateBaseDate(
  value: Date,
  baseOption: BaseDateOption = "year",
): Date {
  // 如果是具体日期，直接返回
  if (baseOption instanceof Date) {
    return baseOption;
  }

  const year = value.getFullYear();
  const month = value.getMonth();

  switch (baseOption) {
    case "year":
      // 当年1月1日
      return new Date(year, 0, 1);

    case "month":
      // 当月1号
      return new Date(year, month, 1);

    case "quarter": {
      // 计算当前季度的第一天
      // Q1: 0月(1月), Q2: 3月(4月), Q3: 6月(7月), Q4: 9月(10月)
      const quarterStartMonth = Math.floor(month / 3) * 3;
      return new Date(year, quarterStartMonth, 1);
    }

    default:
      return new Date(year, 0, 1);
  }
}

export function WeekPicker({
  baseDate = "year",
  weekFormat,
  minDate,
  maxDate,
  value,
  classNames,
  ...datePickerProps
}: WeekPickerProps) {
  // 计算周次和格式化结果
  const resultText = useMemo(() => {
    if (!value) return "";

    const actualBaseDate = calculateBaseDate(value, baseDate);

    const weeks = dayjs(value).diff(dayjs(actualBaseDate), "weeks") + 1;

    return weekFormat ? weekFormat(value, weeks) : `周次：${weeks}周`;
  }, [value, baseDate, weekFormat]);

  return (
    <div className="flex items-center gap-4">
      <div className="flex-1">
        <ControlledDatePicker
          {...datePickerProps}
          value={value}
          minDate={minDate}
          maxDate={maxDate}
          showTime={false}
          classNames={classNames}
        />
      </div>

      {
        <div className="text-muted-foreground min-w-[100px] text-sm">
          {value && resultText}
        </div>
      }
    </div>
  );
}
