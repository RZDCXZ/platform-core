import { format } from "date-fns";
import { zhCN } from "date-fns/locale";
import { X } from "lucide-react";
import React from "react";

import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";

// 中文月份名称
const chineseMonths = [
  "一月",
  "二月",
  "三月",
  "四月",
  "五月",
  "六月",
  "七月",
  "八月",
  "九月",
  "十月",
  "十一月",
  "十二月",
];

// 中文星期名称
const chineseWeekdays = ["日", "一", "二", "三", "四", "五", "六"];

export interface ControlledDatePickerProps {
  value?: Date;
  onChange?: (date: Date | undefined) => void;
  placeholder?: string;
  disabled?: boolean;
  allowClear?: boolean;
  displayFormatter?: (date: Date) => string;
  minDate?: Date;
  maxDate?: Date;
  classNames?: {
    button?: string;
    popover?: string;
    calendar?: string;
    wrapper?: string;
    clearButton?: string;
  };
  "aria-invalid"?: boolean; // 添加错误状态支持
}

export function ControlledDatePicker(props: ControlledDatePickerProps) {
  const {
    value,
    onChange,
    placeholder = "请选择日期",
    disabled,
    allowClear = true,
    displayFormatter,
    minDate,
    maxDate,
    classNames,
    "aria-invalid": ariaInvalid,
  } = props;

  const [isOpen, setIsOpen] = React.useState(false);

  const handleDateSelect = (date: Date | undefined) => {
    onChange?.(date);
    if (date) {
      setIsOpen(false);
    }
  };

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    onChange?.(undefined);
  };

  const formatDate = (date: Date) => {
    return displayFormatter
      ? displayFormatter(date)
      : format(date, "PPP", { locale: zhCN });
  };

  return (
    <div
      className={cn(
        "flex h-8 items-center rounded-lg border-[1px] bg-transparent text-sm",
        disabled && "cursor-not-allowed opacity-50",
        classNames?.wrapper,
        ariaInvalid && "border-destructive", // 添加错误样式
      )}
    >
      <Popover open={isOpen} onOpenChange={setIsOpen}>
        <PopoverTrigger asChild>
          <Button
            variant="ghost"
            disabled={disabled}
            className={cn(
              "flex h-full w-full justify-between px-3 font-normal shadow-none hover:bg-transparent",
              !value && "text-muted-foreground",
              classNames?.button,
            )}
          >
            {value ? (
              formatDate(value)
            ) : (
              <span className="text-foreground/40">{placeholder}</span>
            )}
            {allowClear && value && !disabled ? (
              <div
                onClick={(e) => {
                  handleClear(e);
                }}
              >
                <X className="bg-foreground/10 size-4 cursor-pointer rounded-full opacity-60" />
              </div>
            ) : null}
          </Button>
        </PopoverTrigger>
        <PopoverContent
          className={cn("w-auto p-0", classNames?.popover)}
          align="start"
        >
          <Calendar
            mode="single"
            selected={value}
            onSelect={handleDateSelect}
            className={cn(classNames?.calendar, "w-full")}
            formatters={{
              formatMonthDropdown: (date) => chineseMonths[date.getMonth()],
              formatWeekdayName: (date) => chineseWeekdays[date.getDay()],
            }}
            locale={zhCN}
            disabled={[
              ...(minDate ? [{ before: minDate }] : []),
              ...(maxDate ? [{ after: maxDate }] : []),
            ]}
          />
        </PopoverContent>
      </Popover>
    </div>
  );
}
