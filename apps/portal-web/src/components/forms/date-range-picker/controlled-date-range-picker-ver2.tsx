"use client";

import dayjs from "dayjs";
import { Calendar as CalendarIcon, Check, X, XIcon } from "lucide-react";
import React, { useMemo, useRef, useState } from "react";
import { DayPickerProps, DateRange as RangeType } from "react-day-picker";
import { zhCN } from "react-day-picker/locale";

import { DateRange } from "@/components/forms/date-range-picker";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Card, CardContent } from "@/components/ui/card";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";

export interface ControlledDateRangePickerVer2Props {
  classNames?: {
    wrapper?: string;
    trigger?: string;
    calendar?: DayPickerProps["classNames"];
  };
  value?: DateRange;
  onChange?: (range: DateRange) => void;
  disabled?: boolean;
  allowClear?: boolean;
  extraTool?: ({
    dateRange,
    updateDateRange,
  }: {
    dateRange: RangeType | undefined;
    updateDateRange: (value: RangeType | undefined) => void;
  }) => React.ReactNode;
}

function dateRangeToRangeType(value: DateRange | undefined): RangeType {
  if (!value) return { from: undefined, to: undefined };
  const { start, end } = value;
  return { from: start || undefined, to: end || undefined };
}

function rangeTypeToDateRange(value: RangeType | undefined): DateRange {
  if (!value) return { start: null, end: null };
  const { from, to } = value;
  return { start: from || null, end: to || null };
}

export function ControlledDateRangePickerVer2({
  value,
  onChange,
  classNames,
  disabled,
  allowClear,
  extraTool,
}: ControlledDateRangePickerVer2Props) {
  const memorizedValue = useMemo(() => dateRangeToRangeType(value), [value]);
  const prevRange = useRef<RangeType>(memorizedValue);

  const [isOpen, setIsOpen] = useState(false);
  const [dateRange, setDateRange] = useState<RangeType | undefined>(
    memorizedValue,
  );

  const updateDateRange = (value?: RangeType) => {
    setDateRange(value);
  };

  const extra = extraTool?.({ dateRange, updateDateRange });

  const handleSelectRange = (_: RangeType | undefined, trigger?: Date) => {
    if (!trigger) {
      setDateRange(undefined);
      return;
    }
    const { from: prevFrom, to: prevTo } = prevRange.current;
    let nextRange: RangeType = { from: undefined, to: undefined };
    if ((prevFrom && prevTo) || (!prevFrom && !prevTo)) {
      nextRange = { from: trigger, to: undefined };
    }
    if (prevFrom && !prevTo) {
      nextRange = { from: prevFrom, to: trigger };
    }
    if (!prevFrom && prevTo) {
      nextRange = { from: undefined, to: undefined };
    }
    const correctRange: RangeType =
      nextRange.from && nextRange.to
        ? dayjs(nextRange.from).isAfter(dayjs(nextRange.to))
          ? { from: nextRange.to, to: nextRange.from }
          : { from: nextRange.from, to: nextRange.to }
        : nextRange;
    setDateRange(correctRange);
    prevRange.current = correctRange;
    return;
  };

  const handleSubmit = () => {
    onChange?.(rangeTypeToDateRange(dateRange));
    setIsOpen(false);
  };

  const handleCancel = () => {
    setDateRange(memorizedValue);
    setIsOpen(false);
  };

  return (
    <div
      className={cn(
        "flex w-full cursor-pointer items-center gap-3 text-xs",
        classNames?.wrapper,
      )}
    >
      <Popover
        open={isOpen}
        onOpenChange={(open) => {
          setIsOpen(open);
        }}
      >
        <PopoverTrigger asChild>
          <Button
            className={cn(
              "size-full justify-between gap-2 p-0 text-xs font-normal leading-[18px] hover:bg-transparent",
              classNames?.trigger,
            )}
            variant="ghost"
            type="button"
            onClick={() => {
              setIsOpen(true);
            }}
            disabled={disabled}
          >
            <span>
              {dateRange?.from
                ? dayjs(dateRange.from).format("YYYY/M/D")
                : "----/--/--"}
            </span>
            <span className="text-foreground/40">~</span>
            <span>
              {dateRange?.to
                ? dayjs(dateRange.to).format("YYYY/M/D")
                : "----/--/--"}
            </span>
            {dateRange && allowClear ? (
              <div
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setDateRange(undefined);
                  prevRange.current = { from: undefined, to: undefined };
                  onChange?.({ start: null, end: null });
                }}
              >
                <X size={16} className="text-foreground" />
              </div>
            ) : (
              <div>
                <CalendarIcon size={16} color="#4B4F53" />
              </div>
            )}
          </Button>
        </PopoverTrigger>
        <PopoverContent
          className="w-auto overflow-hidden rounded-[6px] p-0"
          align="center"
          sideOffset={10}
          onInteractOutside={handleCancel}
        >
          <Card className="w-fit border-none !p-0 shadow-none">
            <CardContent className="flex flex-col gap-2 p-3">
              <Calendar
                mode="range"
                defaultMonth={dateRange?.from ?? new Date()}
                selected={dateRange}
                onSelect={handleSelectRange}
                numberOfMonths={2}
                className="p-0"
                locale={zhCN}
                classNames={{
                  today: "bg-transparent",
                  day: "[&>[data-range-start=true]]:rounded-l-[6px] [&>[data-range-end=true]]:rounded-r-[6px] [&>[data-selected-single=true]]:rounded-[6px]",
                  outside:
                    "cursor-default [&>button]:cursor-default [&>button]:pointer-events-none [&>button]:text-transparent! [&>button]:bg-transparent! bg-transparent!",
                  ...classNames?.calendar,
                }}
              />
              <div className="flex items-center justify-between">
                <div className="grow">{extra}</div>
                <div className="flex items-center gap-2">
                  <Button
                    className="rounded-lg"
                    color="primary"
                    onClick={handleSubmit}
                    size="sm"
                  >
                    <Check size={16} />
                    确定
                  </Button>
                  <Button
                    className="rounded-lg"
                    variant="outline"
                    onClick={handleCancel}
                    size="sm"
                  >
                    <XIcon size={16} />
                    取消
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </PopoverContent>
      </Popover>
    </div>
  );
}
