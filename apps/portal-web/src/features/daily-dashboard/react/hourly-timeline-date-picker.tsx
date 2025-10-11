"use client";

import dayjs from "dayjs";
import { useState } from "react";

import { ControlledDateRangePicker } from "@/components/forms/date-range-picker/controlled-date-range-picker";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

interface HourlyTimelineDatePickerProps {
  value: {
    start: Date | null;
    end: Date | null;
  };
  onChange: (range: { start: Date | null; end: Date | null }) => void;
  disabled?: boolean;
  label?: string;
}

export function HourlyTimelineDatePicker({
  value,
  onChange,
  disabled = false,
  label = "统计时间",
}: HourlyTimelineDatePickerProps) {
  // 添加临时状态,用于快捷按钮选择
  const [tempRange, setTempRange] = useState<{
    start: Date | null;
    end: Date | null;
  } | null>(null);

  // 自定义显示格式:只显示到小时
  const displayFormatter = (date: Date) => {
    return dayjs(date).format("YYYY-MM-DD HH");
  };

  // 处理时间变化,将分秒设置为0,精确到小时
  const handleChange = (range: { start: Date | null; end: Date | null }) => {
    const normalizedRange = {
      start: range.start ? dayjs(range.start).startOf("hour").toDate() : null,
      end: range.end ? dayjs(range.end).startOf("hour").toDate() : null,
    };
    onChange(normalizedRange);
    // 清除临时状态
    setTempRange(null);
  };

  // 处理快捷按钮点击 - 只设置临时状态,不触发 onChange
  const handleQuickSelect = (range: {
    start: Date | null;
    end: Date | null;
  }) => {
    const normalizedRange = {
      start: range.start ? dayjs(range.start).startOf("hour").toDate() : null,
      end: range.end ? dayjs(range.end).startOf("hour").toDate() : null,
    };
    setTempRange(normalizedRange);
  };

  // 快捷选项组件(放在面板内部)
  const extraTool = (
    <div className="flex items-center gap-2">
      <ToggleGroup type="single" className="gap-1">
        <ToggleGroupItem
          value="yesterday"
          onClick={() =>
            handleQuickSelect({
              start: dayjs().subtract(1, "day").startOf("day").toDate(),
              end: dayjs().startOf("day").toDate(),
            })
          }
          className="h-6 cursor-pointer px-2 text-xs font-normal"
        >
          昨天
        </ToggleGroupItem>
        <ToggleGroupItem
          value="past24h"
          onClick={() =>
            handleQuickSelect({
              start: dayjs().subtract(24, "hour").toDate(),
              end: new Date(),
            })
          }
          className="h-6 cursor-pointer px-2 text-xs font-normal"
        >
          近24小时
        </ToggleGroupItem>
        <ToggleGroupItem
          value="past72h"
          onClick={() =>
            handleQuickSelect({
              start: dayjs().subtract(72, "hour").toDate(),
              end: new Date(),
            })
          }
          className="h-6 cursor-pointer px-2 text-xs font-normal"
        >
          近72小时
        </ToggleGroupItem>
      </ToggleGroup>
    </div>
  );

  // 使用临时值或实际值
  const displayValue = tempRange || value;

  // 监听弹窗关闭,清除临时状态
  const handlePopoverOpenChange = (open: boolean) => {
    if (!open && tempRange) {
      // 弹窗关闭时,如果有临时状态,清除它以恢复原值
      setTempRange(null);
    }
  };

  return (
    <div className="border-border flex h-8 items-center rounded-lg border-[1px] px-3 py-2">
      <span className="!text-foreground/60 shrink-0 text-xs">{label}</span>
      <div className="bg-separator h-full w-[0.5px] shrink-0" />
      <div className="min-w-[270px]">
        <ControlledDateRangePicker
          value={displayValue}
          onChange={handleChange}
          showTime={true}
          showTimeColumns={{ hour: true, minute: false, second: false }}
          placeholder={["开始时间", "结束时间"]}
          displayFormatter={displayFormatter}
          extraTool={extraTool}
          disabled={disabled}
          classNames={{
            wrapper: "border-0 h-auto",
            input: "text-xs",
          }}
          onPopoverOpenChange={handlePopoverOpenChange}
        />
      </div>
    </div>
  );
}
