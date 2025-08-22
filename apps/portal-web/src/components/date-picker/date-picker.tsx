"use client";

import { zhCN } from "date-fns/locale/zh-CN";
import { Calendar } from "lucide-react";
import { useState, useRef, useEffect } from "react";
import ReactDatePicker, {
  registerLocale,
  type DatePickerProps as ReactDatePickerProps,
} from "react-datepicker";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import "react-datepicker/dist/react-datepicker.css";
import "./date-picker.css";
// 注册中文语言包
registerLocale("zh-CN", zhCN);

// 扩展原始DatePickerProps类型
export type DatePickerProps = ReactDatePickerProps & {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- 允许任何类型
  onConfirm?: (date: any) => void;
  iconPosition?: "left" | "right";
};

export function DatePicker({
  selected,
  className,
  dateFormat = "yyyy-MM-dd",
  timeFormat = "HH:mm",
  isClearable = true,
  placeholderText = "请选择日期",
  timeIntervals = 1,
  onChange,
  onConfirm,
  selectsRange,
  selectsMultiple,
  startDate,
  endDate,
  selectedDates,
  iconPosition = "left",
  ...props
}: DatePickerProps) {
  const datePickerRef = useRef<ReactDatePicker>(null);

  // 初始化状态值
  const getInitialValue = () => {
    if (selectsRange) return [startDate || null, endDate || null];
    if (selectsMultiple) return selectedDates || [];
    return selected || null;
  };

  // 确认值
  const [confirmedValue, setConfirmedValue] = useState(getInitialValue);
  // 临时值
  const [tempValue, setTempValue] = useState(confirmedValue);

  // 监听selected值变化
  useEffect(() => {
    if (selectsRange) {
      const newValue = [startDate || null, endDate || null];
      setConfirmedValue(newValue);
      setTempValue(newValue);
    } else if (selectsMultiple) {
      const newValue = selectedDates || [];
      setConfirmedValue(newValue);
      setTempValue(newValue);
    } else {
      setConfirmedValue(selected || null);
      setTempValue(selected || null);
    }
  }, [
    selected,
    startDate,
    endDate,
    selectedDates,
    selectsRange,
    selectsMultiple,
  ]);

  // 处理空值逻辑
  const handleEmptyValue = () => {
    setConfirmedValue(null);
    setTempValue(null);
    onConfirm?.(null);
  };

  // 关闭日历
  const handleCalendarClose = () => {
    setTempValue(confirmedValue);
  };

  const handleChange = (
    newValue: Date | Date[] | null | [Date | null, Date | null],
  ) => {
    // 处理空值和[null, null]的情况
    if (
      !newValue ||
      (Array.isArray(newValue) &&
        newValue.length === 2 &&
        newValue[0] === null &&
        newValue[1] === null)
    ) {
      handleEmptyValue();
      return;
    }

    setTempValue(newValue);

    onChange?.(newValue as Date & Date[] & null & [Date | null, Date | null]);
  };

  const handleConfirm = () => {
    setConfirmedValue(tempValue);
    onConfirm?.(tempValue);
    datePickerRef.current?.setOpen(false);
  };

  // 构建日期选择器属性
  const getDatePickerProps = () => {
    // 如果是范围选择器
    if (selectsRange) {
      if (tempValue === null) {
        return {
          startDate: null,
          endDate: null,
          selectsRange,
        };
      }

      const rangeValue = tempValue as [Date | null, Date | null];
      return {
        startDate: rangeValue[0],
        endDate: rangeValue[1],
        selectsRange,
      };
    }

    // 如果是多选选择器
    if (selectsMultiple) {
      if (tempValue === null) {
        return {
          selected: null,
          selectsMultiple,
          selectedDates: [],
        };
      }

      return {
        selected: null,
        selectsMultiple,
        selectedDates: tempValue as Date[],
      };
    }

    // 如果是单选选择器
    return { selected: tempValue as Date | null };
  };

  return (
    <ReactDatePicker
      className={cn(
        "outline-hidden placeholder:!text-foreground/40 border-border rounded-md border px-3 py-2 text-sm",
        className,
      )}
      wrapperClassName={cn(
        iconPosition === "right" && "icon-position-right",
        iconPosition === "right" &&
          isClearable &&
          (confirmedValue || tempValue) &&
          "icon-hidden",
      )}
      dateFormat={dateFormat}
      icon={<Calendar />}
      isClearable={isClearable}
      locale="zh-CN"
      onCalendarClose={handleCalendarClose}
      onChange={handleChange}
      placeholderText={placeholderText}
      ref={datePickerRef}
      shouldCloseOnSelect={false}
      timeCaption="时间"
      timeFormat={timeFormat}
      timeInputLabel="时间"
      timeIntervals={timeIntervals}
      {...getDatePickerProps()}
      {...props}
    >
      <Button
        className="rounded-lg"
        color="primary"
        onClick={handleConfirm}
        size="sm"
        type="button"
      >
        确认
      </Button>
    </ReactDatePicker>
  );
}
