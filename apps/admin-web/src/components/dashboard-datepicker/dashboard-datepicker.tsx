import { DatePicker, Flex } from "antd";
import dayjs, { Dayjs } from "dayjs";
import customParseFormat from "dayjs/plugin/customParseFormat";
import isoWeek from "dayjs/plugin/isoWeek";
import relativeTime from "dayjs/plugin/relativeTime";
import timezone from "dayjs/plugin/timezone";
import utc from "dayjs/plugin/utc";
import weekOfYear from "dayjs/plugin/weekOfYear";
import { useState } from "react";

import "dayjs/locale/zh-cn";

dayjs.locale("zh-cn");
dayjs.extend(relativeTime);
dayjs.extend(weekOfYear);
dayjs.extend(isoWeek);
dayjs.extend(customParseFormat);
dayjs.extend(utc);
dayjs.extend(timezone);

const { RangePicker } = DatePicker;

export type PickerOption =
  | "yesterday"
  | "past7Days"
  | "past30Days"
  | "past12Hours"
  | "past24Hours"
  | "past72Hours"
  | "thisWeek"
  | "past5Weeks"
  | "past10Weeks"
  | "custom";

const presetRangeLabels: Record<PickerOption, string> = {
  yesterday: "昨天",
  past7Days: "近7天",
  past30Days: "近30天",
  past12Hours: "近12小时",
  past24Hours: "近24小时",
  past72Hours: "近72小时",
  thisWeek: "本周",
  past5Weeks: "近5周",
  past10Weeks: "近10周",
  custom: "自定义",
};

export const presetRangeValues: Record<PickerOption, [Dayjs, Dayjs]> = {
  yesterday: [dayjs().subtract(1, "day").startOf("day"), dayjs().subtract(1, "day").endOf("day")],
  past7Days: [dayjs().subtract(1, "week").startOf("day"), dayjs().subtract(1, "day").endOf("day")],
  past30Days: [dayjs().subtract(30, "day").startOf("day"), dayjs().subtract(1, "day").endOf("day")],
  past12Hours: [dayjs().subtract(12, "hour").startOf("hour"), dayjs().subtract(1, "hour").endOf("hour")],
  past24Hours: [dayjs().subtract(24, "hour").startOf("hour"), dayjs().subtract(1, "hour").endOf("hour")],
  past72Hours: [dayjs().subtract(72, "hour").startOf("hour"), dayjs().subtract(1, "hour").endOf("hour")],
  thisWeek: [dayjs().startOf("week").startOf("day"), dayjs().endOf("day")],
  past5Weeks: [dayjs().subtract(4, "week").startOf("week").startOf("day"), dayjs().endOf("day")],
  past10Weeks: [dayjs().subtract(9, "week").startOf("week").startOf("day"), dayjs().endOf("day")],
  custom: [dayjs(), dayjs()],
};

interface DashboardDatepickerProps {
  pickerOptions?: PickerOption[];
  onChange?: (value: [Dayjs | null, Dayjs | null]) => void;
  defaultValue?: Omit<PickerOption, "custom"> | [Dayjs | null, Dayjs | null];
  showTime?: boolean;
  format?: string;
}

export const DashboardDatepicker = ({
  pickerOptions = ["custom"],
  onChange,
  defaultValue,
  showTime = false,
  format = "YYYY-MM-DD",
}: DashboardDatepickerProps) => {
  const init: [Dayjs | null, Dayjs | null] = defaultValue
    ? Array.isArray(defaultValue)
      ? defaultValue
      : presetRangeValues[defaultValue as PickerOption]
    : [null, null];
  const initSelect: PickerOption | null =
    defaultValue && !Array.isArray(defaultValue) ? (defaultValue as PickerOption) : null;
  const [dateRange, setDateRange] = useState<[Dayjs | null, Dayjs | null]>(init);
  const [select, setSelect] = useState<PickerOption | null>(initSelect);

  const handleChange = (range: [Dayjs | null, Dayjs | null]) => {
    setDateRange(range);
    onChange?.(range);
  };

  const handleRangepickerChange = (e: [Dayjs, Dayjs] | null) => {
    setSelect(null);
    if (e) {
      let [start, end] = e;
      if (showTime) {
        end = end.endOf("hour");
      } else {
        end = end.endOf("day");
      }
      handleChange([start, end]);
    } else {
      handleChange([null, null]);
    }
  };

  return (
    <Flex justify="center" align="center" gap={16} style={{ fontSize: "14px" }}>
      {pickerOptions.map((option) => {
        if (option === "custom") {
          return (
            <RangePicker
              key={option}
              value={dateRange}
              showTime={showTime}
              format={format}
              onChange={handleRangepickerChange}
              disabledDate={(current) => current && current > dayjs().endOf("day")}
            />
          );
        }
        return (
          <div
            style={{
              fontWeight: "normal",
              color: option === select ? "rgba(0, 186, 251, 1)" : "rgba(0, 0, 0, 0.65)",
              cursor: "pointer",
            }}
            onClick={() => {
              setSelect(option);
              handleChange(presetRangeValues[option]);
            }}
            key={option}
          >
            {presetRangeLabels[option]}
          </div>
        );
      })}
    </Flex>
  );
};
