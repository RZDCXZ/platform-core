"use client";

import { format } from "date-fns";
import { zhCN } from "date-fns/locale";
import { X, Clock } from "lucide-react";
import React from "react";

import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";

import { TimePickerContent } from "./time-picker-content";

export interface ControlledTimePickerProps {
  value?: Date | null;
  onChange?: (time: Date | null) => void;
  placeholder?: string;
  disabled?: boolean;
  allowClear?: boolean;
  displayFormatter?: (date: Date) => string;
  classNames?: {
    button?: string;
    popover?: string;
    wrapper?: string;
    clearButton?: string;
  };
}

export function ControlledTimePicker(props: ControlledTimePickerProps) {
  const {
    value,
    onChange,
    placeholder = "请选择时间",
    disabled,
    allowClear = true,
    displayFormatter,
    classNames,
  } = props;

  const [isOpen, setIsOpen] = React.useState(false);
  const [tempTime, setTempTime] = React.useState<Date | null>(value ?? null);

  React.useEffect(() => {
    setTempTime(value ?? null);
  }, [value]);

  const handleTimeChange = (time: Date | undefined) => {
    setTempTime(time ?? null);
  };

  const handleConfirm = () => {
    onChange?.(tempTime);
    setIsOpen(false);
  };

  const handlePopoverOpenChange = (open: boolean) => {
    if (!open) {
      // 关闭时重置为外部值
      setTempTime(value ?? null);
    }
    setIsOpen(open);
  };

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    setTempTime(null);
    onChange?.(null);
  };

  const getDisplayValue = () => {
    return isOpen ? tempTime : value;
  };

  const formatTime = (time: Date) => {
    if (displayFormatter) {
      return displayFormatter(time);
    }

    const timeFormat = "HH:mm:ss";
    return format(time, timeFormat, { locale: zhCN });
  };

  return (
    <div
      className={cn(
        "flex h-8 items-center rounded-lg border-[1px] bg-transparent text-sm",
        disabled && "cursor-not-allowed opacity-50",
        classNames?.wrapper,
      )}
    >
      <Popover open={isOpen} onOpenChange={handlePopoverOpenChange}>
        <PopoverTrigger asChild>
          <Button
            variant="ghost"
            disabled={disabled}
            className={cn(
              "flex h-full w-full justify-between px-3 font-normal shadow-none hover:bg-transparent",
              !getDisplayValue() && "text-muted-foreground",
              classNames?.button,
            )}
          >
            {getDisplayValue() ? (
              formatTime(getDisplayValue()!)
            ) : (
              <span className="text-foreground/40">{placeholder}</span>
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
              <Clock className="size-4 opacity-60" />
            )}
          </Button>
        </PopoverTrigger>
        <PopoverContent
          className={cn("w-auto p-0", classNames?.popover)}
          align="start"
        >
          <div className="bg-card flex flex-col border-l">
            <TimePickerContent
              value={tempTime ?? undefined}
              onChange={handleTimeChange}
              disabled={disabled}
              className="w-32"
            />
            <div className="flex justify-center border-t p-2">
              <Button
                size="sm"
                onClick={handleConfirm}
                className="h-7 rounded-lg px-3 text-xs"
              >
                确认
              </Button>
            </div>
          </div>
        </PopoverContent>
      </Popover>
    </div>
  );
}
