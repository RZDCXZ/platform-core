import { format } from "date-fns";
import { zhCN } from "date-fns/locale";
import { X, Calendar as CalendarIcon } from "lucide-react";
import React from "react";

import { TimePickerContent } from "@/components/forms/time-picker/time-picker-content";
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
  value?: Date | null;
  onChange?: (date: Date | null) => void;
  placeholder?: string;
  disabled?: boolean;
  allowClear?: boolean;
  displayFormatter?: (date: Date) => string;
  minDate?: Date;
  maxDate?: Date;
  showTime?: boolean;
  showTimeColumns?: {
    hour?: boolean;
    minute?: boolean;
    second?: boolean;
  };
  showIcon?: boolean;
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
  onConfirm?: (date: Date | null) => void;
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
    showTime = false,
    showTimeColumns,
    showIcon = true,
    classNames,
    "aria-invalid": ariaInvalid,
    extraTool,
    onPopoverOpenChange: externalOnPopoverOpenChange,
    onConfirm,
  } = props;

  const [isOpen, setIsOpen] = React.useState(false);
  const [tempDate, setTempDate] = React.useState<Date | null>(value ?? null);

  React.useEffect(() => {
    setTempDate(value ?? null);
  }, [value]);

  const handleDateSelect = (date: Date | undefined) => {
    if (!showTime) {
      // 没有时间选择器时，选择日期后立即赋值并关闭
      onChange?.(date ?? null);
      if (date) {
        setIsOpen(false);
      }
      return;
    }

    // 有时间选择器时，只更新临时状态
    if (date) {
      // 保留原有时间，只更新日期
      const newDate = new Date(date);
      if (tempDate) {
        newDate.setHours(
          tempDate.getHours(),
          tempDate.getMinutes(),
          tempDate.getSeconds(),
        );
      }
      setTempDate(newDate);
    } else {
      setTempDate(null);
    }
  };

  const handleTimeChange = (time: Date | undefined) => {
    if (!time) return;

    // 如果没有选择日期，使用当前日期作为默认值
    const baseDate = tempDate || new Date();
    const newDate = new Date(baseDate);
    newDate.setHours(time.getHours(), time.getMinutes(), time.getSeconds());
    setTempDate(newDate);
  };

  const handleConfirm = () => {
    onChange?.(tempDate);
    onConfirm?.(tempDate);
    setIsOpen(false);
  };

  const handlePopoverOpenChange = (open: boolean) => {
    if (!open && showTime) {
      // 只有带时间选择器才需要确认，关闭时重置为外部值
      setTempDate(value ?? null);
    }
    setIsOpen(open);
    // 调用外部回调
    externalOnPopoverOpenChange?.(open);
  };

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    setTempDate(null);
    onChange?.(null);
  };

  const getDisplayValue = () => {
    return isOpen && showTime ? tempDate : value;
  };

  const formatDate = (date: Date) => {
    if (displayFormatter) {
      return displayFormatter(date);
    }

    const dateFormat = showTime ? "yyyy-MM-dd HH:mm:ss" : "yyyy-MM-dd";
    return format(date, dateFormat);
  };

  return (
    <div
      className={cn(
        "flex h-9 items-center rounded-lg border-[0.5px] bg-transparent px-3 py-2 text-sm",
        disabled && "cursor-not-allowed opacity-50",
        classNames?.wrapper,
        ariaInvalid && "border-destructive", // 添加错误样式
      )}
    >
      <Popover open={isOpen} onOpenChange={handlePopoverOpenChange}>
        <PopoverTrigger asChild>
          <Button
            variant="ghost"
            disabled={disabled}
            className={cn(
              "flex h-full w-full justify-between !p-0 font-normal shadow-none hover:bg-transparent",
              !value && "text-muted-foreground",
              classNames?.input,
            )}
          >
            {getDisplayValue() ? (
              formatDate(getDisplayValue()!)
            ) : (
              <span className="text-placeholder">{placeholder}</span>
            )}
            {allowClear && getDisplayValue() && !disabled ? (
              <div
                onClick={(e) => {
                  handleClear(e);
                }}
              >
                <X className="bg-foreground/10 size-4 cursor-pointer rounded-full opacity-60" />
              </div>
            ) : (
              showIcon && <CalendarIcon className="size-4 opacity-60" />
            )}
          </Button>
        </PopoverTrigger>
        <PopoverContent
          className={cn("w-auto p-0", classNames?.popover)}
          align="start"
        >
          <div className="flex flex-col">
            <div className="flex">
              <Calendar
                mode="single"
                selected={tempDate ?? undefined}
                onSelect={handleDateSelect}
                // Ensure calendar opens on the selected month when reopening
                defaultMonth={tempDate ?? value ?? undefined}
                className={cn(classNames?.calendar, "bg-card pt-1.5! w-full")}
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
              {showTime && (
                <div className="bg-card border-l">
                  <TimePickerContent
                    value={tempDate ?? undefined}
                    onChange={handleTimeChange}
                    disabled={disabled}
                    showColumns={showTimeColumns}
                  />
                </div>
              )}
            </div>
            {showTime && (
              <div className="bg-card flex items-center border-t p-2">
                {extraTool && <div className="flex-1">{extraTool}</div>}
                <div className={cn(!extraTool && "ml-auto")}>
                  <Button
                    size="sm"
                    onClick={handleConfirm}
                    className="h-7 rounded-lg px-3 text-xs"
                    disabled={!tempDate}
                  >
                    确认
                  </Button>
                </div>
              </div>
            )}
          </div>
        </PopoverContent>
      </Popover>
    </div>
  );
}
