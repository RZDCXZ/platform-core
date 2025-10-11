"use client";

import dayjs from "dayjs";
import { useEffect, useState } from "react";
import { DateRange as RangeType } from "react-day-picker";

import {
  ControlledDateRangePickerVer2,
  ControlledDateRangePickerVer2Props,
} from "@/components/forms/date-range-picker/controlled-date-range-picker-ver2";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

export function DateRangePicker({
  value,
  onChange,
  classNames,
  disabled,
  label = "统计时间",
}: ControlledDateRangePickerVer2Props & { label?: string }) {
  return (
    <div className="border-border flex h-8 w-[270px] items-center gap-2 rounded-lg border-[1px] px-3 py-2">
      <span className="!text-foreground/60 shrink-0 text-xs">{label}</span>
      <div className="bg-separator h-full w-[0.5px] shrink-0" />
      <div className="grow">
        <ControlledDateRangePickerVer2
          value={value}
          onChange={onChange}
          classNames={classNames}
          disabled={disabled}
          allowClear
          extraTool={RecentDatePicker}
        />
      </div>
    </div>
  );
}

function RecentDatePicker({
  dateRange,
  updateDateRange,
}: {
  dateRange: RangeType | undefined;
  updateDateRange: (value: RangeType | undefined) => void;
}) {
  const [value, setValue] = useState<
    "yesterday" | "past7days" | "lastMonth" | ""
  >("");
  const handleSelectYesterday = () => {
    setValue("yesterday");
    const yesterday = dayjs().subtract(1, "day").toDate();
    updateDateRange({ from: yesterday, to: new Date() });
  };
  const handleSelectPast7Days = () => {
    setValue("past7days");
    const past = dayjs().subtract(7, "day").toDate();
    updateDateRange({ from: past, to: new Date() });
  };
  const handleSelectLastMonth = () => {
    setValue("lastMonth");
    const past = dayjs().subtract(30, "day").toDate();
    updateDateRange({ from: past, to: new Date() });
  };
  useEffect(() => {
    if (!dateRange) return;
    const { from, to } = dateRange;
    const start = dayjs(from).startOf("day");
    const end = dayjs(to).startOf("d");

    if (!to || !end.isSame(dayjs().startOf("day"))) {
      setValue("");
      return;
    }

    if (start.isSame(dayjs().subtract(1, "day").startOf("day"))) {
      setValue("yesterday");
    } else if (start.isSame(dayjs().subtract(7, "day").startOf("day"))) {
      setValue("past7days");
    } else if (start.isSame(dayjs().subtract(30, "day").startOf("day"))) {
      setValue("lastMonth");
    } else {
      setValue("");
    }
  }, [dateRange]);
  return (
    <div className="flex items-center">
      <ToggleGroup type="single" value={value}>
        <ToggleGroupItem
          value="yesterday"
          onClick={handleSelectYesterday}
          className="font-normal"
        >
          昨天
        </ToggleGroupItem>
        <ToggleGroupItem
          value="past7days"
          onClick={handleSelectPast7Days}
          className="font-normal"
        >
          近7天
        </ToggleGroupItem>
        <ToggleGroupItem
          value="lastMonth"
          onClick={handleSelectLastMonth}
          className="font-normal"
        >
          近30天
        </ToggleGroupItem>
      </ToggleGroup>
    </div>
  );
}
