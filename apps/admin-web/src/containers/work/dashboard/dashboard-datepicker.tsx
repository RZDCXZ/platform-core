import { DatePicker, Radio } from "antd";
import dayjs, { Dayjs } from "dayjs";
import customParseFormat from "dayjs/plugin/customParseFormat";
import React, { useEffect, useState } from "react";
import styled from "styled-components";

interface componentProps {
  sendRankChartDate: (interval: string[]) => void;
}

type RangeValue = [Dayjs | null, Dayjs | null];

dayjs.extend(customParseFormat);

const { RangePicker } = DatePicker;
export const dateFormat = "YYYY-MM-DD";

function toDateRange(dateInterval): RangeValue {
  let start, end;
  switch (dateInterval) {
    case "curYear":
      end = new Date();
      start = new Date(end);
      start.setFullYear(start.getFullYear() - 1);
      break;

    case "curMonth":
      end = new Date();
      start = new Date(end);
      start.setMonth(start.getMonth() - 1);
      break;

    case "curWeek":
      end = new Date();
      start = new Date(end);
      start.setDate(end.getDate() - 7);
      break;
  }

  return [dayjs(start), dayjs(end)];
}

export const DashboardDatepicker: React.FC<componentProps> = (props: componentProps) => {
  const { sendRankChartDate } = props;
  const [dateInterval, setDateInterval] = useState<string>("curMonth");
  const [dateRange, setDateRange] = useState<RangeValue>([null, null]);

  function changeDate(e) {
    if (e === null) {
      setDateRange([null, null]);
      return;
    }
    setDateRange([e[0], e[1]]);
    setDateInterval("customize");
  }

  function disabledDate(current: Dayjs) {
    const tooLate = dateRange[0] && current.diff(dateRange[0], "day") >= 365;
    const tooEarly = dateRange[1] && dateRange[1].diff(current, "day") >= 365;
    return !!tooEarly || !!tooLate;
  }

  useEffect(() => {
    if (dateInterval === "customize") return;
    setDateRange(toDateRange(dateInterval));
  }, [dateInterval]);

  useEffect(() => {
    if (dateRange[0] === null || dateRange[1] === null) return;
    sendRankChartDate([dateRange[0].format(dateFormat), dateRange[1].format(dateFormat)]);
  }, dateRange);

  return (
    <Picker>
      <Radio.Group value={dateInterval}>
        <Radio.Button style={{ border: "none" }} value="curWeek" onClick={() => setDateInterval("curWeek")}>
          本周
        </Radio.Button>
        <Radio.Button style={{ border: "none" }} value="curMonth" onClick={() => setDateInterval("curMonth")}>
          本月
        </Radio.Button>
        <Radio.Button style={{ border: "none" }} value="curYear" onClick={() => setDateInterval("curYear")}>
          全年
        </Radio.Button>
      </Radio.Group>
      <RangePicker
        changeOnBlur
        value={dateRange}
        onCalendarChange={(val) => {
          setDateRange(val);
        }}
        format={dateFormat}
        disabledDate={disabledDate}
        onChange={(e) => changeDate(e)}
      />
    </Picker>
  );
};

const Picker = styled.div`
  display: flex;
  align-items: center;
  margin-right: 24px;
  .ant-radio-button-wrapper:not(:first-child)::before {
    background-color: transparent;
  }
`;
