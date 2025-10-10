"use client";

import React, { useCallback, useEffect, useRef } from "react";

import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";

export interface TimePickerContentProps {
  value?: Date;
  onChange?: (time: Date | undefined) => void;
  disabled?: boolean;
  className?: string;
  showColumns?: {
    hour?: boolean;
    minute?: boolean;
    second?: boolean;
  };
}

interface TimeColumnProps {
  values: number[];
  selectedValue: number;
  onSelect: (value: number) => void;
  disabled?: boolean;
  formatValue?: (value: number) => string;
  className?: string;
  hasValue?: boolean;
}

function TimeColumn({
  values,
  selectedValue,
  onSelect,
  disabled,
  formatValue = (v) => v.toString().padStart(2, "0"),
  className,
  hasValue = true,
}: TimeColumnProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const itemHeight = 32;

  const scrollToSelected = useCallback(() => {
    if (!scrollRef.current) return;

    const selectedIndex = values.indexOf(selectedValue);
    if (selectedIndex === -1) return;

    const scrollTop = selectedIndex * itemHeight;
    scrollRef.current.scrollTo({ top: scrollTop, behavior: "smooth" });
  }, [selectedValue, values]);

  useEffect(() => {
    scrollToSelected();
  }, [scrollToSelected]);

  return (
    <div className={cn("flex flex-col", className)}>
      <ScrollArea
        className="h-58 [&>[data-slot=scroll-area-scrollbar]]:w-2"
        ref={scrollRef}
      >
        <div className="py-2">
          {values.map((value) => (
            <div
              key={value}
              className={cn(
                "flex h-8 cursor-pointer items-center justify-center rounded-md text-sm transition-colors",
                selectedValue === value && hasValue
                  ? "bg-primary text-primary-foreground font-normal"
                  : "hover:bg-muted",
                disabled && "cursor-not-allowed opacity-50",
              )}
              onClick={() => !disabled && onSelect(value)}
            >
              {formatValue(value)}
            </div>
          ))}
        </div>
      </ScrollArea>
    </div>
  );
}

export function TimePickerContent({
  value,
  onChange,
  disabled = false,
  className,
  showColumns = { hour: true, minute: true, second: true },
}: TimePickerContentProps) {
  const hours = Array.from({ length: 24 }, (_, i) => i);
  const minutes = Array.from({ length: 60 }, (_, i) => i);
  const seconds = Array.from({ length: 60 }, (_, i) => i);

  const currentHour = value?.getHours() ?? 0;
  const currentMinute = value?.getMinutes() ?? 0;
  const currentSecond = value?.getSeconds() ?? 0;

  // 计算显示的列数，用于动态调整宽度
  const visibleColumnsCount = [
    showColumns.hour,
    showColumns.minute,
    showColumns.second,
  ].filter((col) => col !== false).length;

  const formatCurrentTime = () => {
    if (!value) return "";

    const parts: string[] = [];
    if (showColumns.hour !== false) {
      parts.push(currentHour.toString().padStart(2, "0"));
    }
    if (showColumns.minute !== false) {
      parts.push(currentMinute.toString().padStart(2, "0"));
    }
    if (showColumns.second !== false) {
      parts.push(currentSecond.toString().padStart(2, "0"));
    }
    return parts.join(":");
  };

  const updateTime = useCallback(
    (hour: number, minute: number, second: number) => {
      const newDate = new Date();
      if (value) {
        newDate.setTime(value.getTime());
      }
      newDate.setHours(hour, minute, second, 0);
      onChange?.(newDate);
    },
    [value, onChange],
  );

  const handleHourChange = (hour: number) => {
    updateTime(hour, currentMinute, currentSecond);
  };

  const handleMinuteChange = (minute: number) => {
    updateTime(currentHour, minute, currentSecond);
  };

  const handleSecondChange = (second: number) => {
    updateTime(currentHour, currentMinute, second);
  };

  // 根据显示的列数动态计算宽度
  const getContainerWidth = () => {
    // 每列宽度约 48px，加上边距和边框
    return visibleColumnsCount * 48 + 16; // 16px 为内边距
  };

  return (
    <div
      className={cn("flex flex-col", className)}
      style={{ width: `${getContainerWidth()}px` }}
    >
      <div className="text-foreground flex h-11 items-center justify-center border-b p-3 text-sm">
        {formatCurrentTime()}
      </div>

      <div className="flex">
        {showColumns.hour !== false && (
          <div
            className={cn(
              "flex-1 p-1",
              (showColumns.minute !== false || showColumns.second !== false) &&
                "border-r",
            )}
          >
            <TimeColumn
              values={hours}
              selectedValue={currentHour}
              onSelect={handleHourChange}
              disabled={disabled}
              hasValue={!!value}
            />
          </div>
        )}

        {showColumns.minute !== false && (
          <div
            className={cn(
              "flex-1 p-1",
              showColumns.second !== false && "border-r",
            )}
          >
            <TimeColumn
              values={minutes}
              selectedValue={currentMinute}
              onSelect={handleMinuteChange}
              disabled={disabled}
              hasValue={!!value}
            />
          </div>
        )}

        {showColumns.second !== false && (
          <div className="flex-1 p-1">
            <TimeColumn
              values={seconds}
              selectedValue={currentSecond}
              onSelect={handleSecondChange}
              disabled={disabled}
              hasValue={!!value}
            />
          </div>
        )}
      </div>
    </div>
  );
}
