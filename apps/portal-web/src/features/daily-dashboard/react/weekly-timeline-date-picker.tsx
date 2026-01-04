"use client";

import dayjs from "dayjs";
import { useEffect, useState } from "react";
import { DateRange as RangeType } from "react-day-picker";

import {
  ControlledDateRangePickerVer2,
  ControlledDateRangePickerVer2Props,
} from "@/components/forms/date-range-picker/controlled-date-range-picker-ver2";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

export function WeeklyTimelineDatePicker({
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
          extraTool={WeeklyDatePicker}
        />
      </div>
    </div>
  );
}

function WeeklyDatePicker({
  dateRange,
  updateDateRange,
}: {
  dateRange: RangeType | undefined;
  updateDateRange: (value: RangeType | undefined) => void;
}) {
  const [value, setValue] = useState<
    "thisWeek" | "past5Weeks" | "past10Weeks" | ""
  >("past5Weeks");

  const handleSelectThisWeek = () => {
    setValue("thisWeek");
    const start = dayjs().startOf("week").startOf("day").toDate();
    const end = dayjs().endOf("day").toDate();
    updateDateRange({ from: start, to: end });
  };

  const handleSelectPast5Weeks = () => {
    setValue("past5Weeks");
    const start = dayjs()
      .subtract(4, "week")
      .startOf("week")
      .startOf("day")
      .toDate();
    const end = dayjs().endOf("day").toDate();
    updateDateRange({ from: start, to: end });
  };

  const handleSelectPast10Weeks = () => {
    setValue("past10Weeks");
    const start = dayjs()
      .subtract(9, "week")
      .startOf("week")
      .startOf("day")
      .toDate();
    const end = dayjs().endOf("day").toDate();
    updateDateRange({ from: start, to: end });
  };

  useEffect(() => {
    if (!dateRange) return;
    const { from, to } = dateRange;
    const start = dayjs(from).startOf("day");
    const end = dayjs(to).startOf("day");

    if (!to || !end.isSame(dayjs().startOf("day"))) {
      setValue("");
      return;
    }

    if (start.isSame(dayjs().startOf("week").startOf("day"))) {
      setValue("thisWeek");
    } else if (
      start.isSame(dayjs().subtract(4, "week").startOf("week").startOf("day"))
    ) {
      setValue("past5Weeks");
    } else if (
      start.isSame(dayjs().subtract(9, "week").startOf("week").startOf("day"))
    ) {
      setValue("past10Weeks");
    } else {
      setValue("");
    }
  }, [dateRange]);

  return (
    <div className="flex items-center">
      <ToggleGroup type="single" value={value}>
        <ToggleGroupItem
          value="thisWeek"
          onClick={handleSelectThisWeek}
          className="font-normal"
        >
          本周
        </ToggleGroupItem>
        <ToggleGroupItem
          value="past5Weeks"
          onClick={handleSelectPast5Weeks}
          className="font-normal"
        >
          近5周
        </ToggleGroupItem>
        <ToggleGroupItem
          value="past10Weeks"
          onClick={handleSelectPast10Weeks}
          className="font-normal"
        >
          近10周
        </ToggleGroupItem>
      </ToggleGroup>
    </div>
  );
}
