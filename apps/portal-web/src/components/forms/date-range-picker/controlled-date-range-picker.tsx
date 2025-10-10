"use client";

import { X, Calendar as CalendarIcon } from "lucide-react";
import React from "react";

import { ControlledDatePicker } from "@/components/forms/date-picker/controlled-date-picker";
import { cn } from "@/lib/utils";

export type DateRange = { start: Date | null; end: Date | null };

export interface ControlledDateRangePickerProps {
  value?: DateRange;
  onChange?: (range: DateRange) => void;
  placeholder?: [string, string];
  disabled?: boolean | [boolean, boolean];
  allowClear?: boolean;
  displayFormatter?: (date: Date) => string;
  showTime?: boolean;
  showTimeColumns?: {
    hour?: boolean;
    minute?: boolean;
    second?: boolean;
  };
  separator?: string;
  classNames?: {
    input?: string;
    popover?: string;
    calendar?: string;
    wrapper?: string;
    clearButton?: string;
  };
  "aria-invalid"?: boolean;
  extraTool?: React.ReactNode;
  onPopoverOpenChange?: (open: boolean) => void;
}

export function ControlledDateRangePicker(
  props: ControlledDateRangePickerProps,
) {
  const {
    value = { start: null, end: null },
    onChange,
    placeholder = ["开始时间", "结束时间"],
    disabled,
    allowClear = true,
    displayFormatter,
    showTime = false,
    showTimeColumns,
    separator = "~",
    classNames,
    "aria-invalid": ariaInvalid,
    extraTool,
    onPopoverOpenChange,
  } = props;

  // 规范化输入数据类型，支持 Date 对象和有效的日期字符串
  const parseDate = (val: unknown): Date | null => {
    if (val instanceof Date) return val;
    if (typeof val === "string" && val) {
      const parsed = new Date(val);
      return isNaN(parsed.getTime()) ? null : parsed;
    }
    return null;
  };

  const dateRange = {
    start: parseDate(value.start),
    end: parseDate(value.end),
  };

  // 统一处理禁用状态，转换为 [开始时间禁用, 结束时间禁用] 格式
  const isDisabled = Array.isArray(disabled)
    ? disabled
    : [disabled ?? false, disabled ?? false];

  // 自动交换时间的辅助函数
  const getSwappedRangeIfNeeded = (
    start: Date | null,
    end: Date | null,
  ): DateRange => {
    // 如果两个时间都存在且开始时间晚于结束时间，则交换
    if (start && end && start.getTime() > end.getTime()) {
      return { start: end, end: start };
    }
    return { start, end };
  };

  // 处理开始时间变化
  const handleStartChange = (date: Date | null) => {
    const swappedRange = getSwappedRangeIfNeeded(date, dateRange.end);
    onChange?.(swappedRange);
  };

  // 处理结束时间变化
  const handleEndChange = (date: Date | null) => {
    const swappedRange = getSwappedRangeIfNeeded(dateRange.start, date);
    onChange?.(swappedRange);
  };

  // 处理清除按钮点击事件
  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    const clearedRange: DateRange = { start: null, end: null };
    onChange?.(clearedRange);
  };

  // 检查是否有选中值（用于显示清除按钮）
  const hasValue = dateRange.start || dateRange.end;

  return (
    <div
      className={cn(
        "flex h-8 items-center rounded-lg border-[1px] bg-transparent text-sm",
        isDisabled[0] && isDisabled[1] && "cursor-not-allowed opacity-50",
        classNames?.wrapper,
        ariaInvalid && "border-destructive",
      )}
    >
      <div className="flex flex-1 items-center">
        {/* 开始日期选择器 */}
        <div className="flex-1">
          <ControlledDatePicker
            value={dateRange.start}
            onChange={handleStartChange}
            placeholder={placeholder[0]}
            disabled={isDisabled[0]}
            allowClear={false}
            displayFormatter={displayFormatter}
            showTime={showTime}
            showTimeColumns={showTimeColumns}
            showIcon={false}
            classNames={classNames}
            extraTool={extraTool}
            onPopoverOpenChange={onPopoverOpenChange}
          />
        </div>

        {/* 分隔符 */}
        <span className="text-foreground/40 px-2">{separator}</span>

        {/* 结束日期选择器 */}
        <div className="flex-1">
          <ControlledDatePicker
            value={dateRange.end}
            onChange={handleEndChange}
            placeholder={placeholder[1]}
            disabled={isDisabled[1]}
            allowClear={false}
            displayFormatter={displayFormatter}
            showTime={showTime}
            showTimeColumns={showTimeColumns}
            showIcon={false}
            classNames={classNames}
            extraTool={extraTool}
            onPopoverOpenChange={onPopoverOpenChange}
          />
        </div>
      </div>

      {/* 右侧图标区域 */}
      <div className="flex items-center">
        {/* 清除按钮 */}
        {allowClear && hasValue && !(isDisabled[0] && isDisabled[1]) ? (
          <div
            onClick={handleClear}
            className={cn("cursor-pointer", classNames?.clearButton)}
          >
            <X className="bg-foreground/10 size-4 rounded-full opacity-60" />
          </div>
        ) : (
          <CalendarIcon className="size-4 opacity-60" />
        )}
      </div>
    </div>
  );
}
