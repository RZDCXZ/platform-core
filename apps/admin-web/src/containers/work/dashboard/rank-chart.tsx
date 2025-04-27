import dayjs from 'dayjs';
import ReactECharts from 'echarts-for-react';
import React, { useEffect, useState } from 'react';

import { dateFormat } from './dashboard-datepicker';
import { fakeContentDate } from './fakedata';

interface componentProps {
  interval: string[];
}

function getDateInRange(interval) {
  const start = dayjs(interval[0], dateFormat);
  const end = dayjs(interval[1], dateFormat);
  const datesInRange = [];
  let current = start;

  while (current.isBefore(end) || current.isSame(end)) {
    datesInRange.push(current.format(dateFormat));
    current = current.add(1, 'day');
  }

  return datesInRange;
}

const RankChart: React.FC<componentProps> = (props) => {
  const { interval } = props;
  const [rankDate, setRankData] = useState([]);

  useEffect(() => {
    const start = fakeContentDate.findIndex((item) => {
      return item.date === interval[0];
    });
    const end = fakeContentDate.findIndex((item) => {
      return item.date === interval[1];
    });
    if (start === -1 && end === -1) {
      if (
        dayjs(interval[1], dateFormat).isBefore(dayjs(fakeContentDate[0].date, dateFormat)) ||
        dayjs(interval[0], dateFormat).isAfter(dayjs(fakeContentDate[fakeContentDate.length - 1].date, dateFormat))
      ) {
        const datesInRange = getDateInRange(interval);
        const noData = datesInRange.map((item) => {
          return { date: item, value: 0 };
        });
        setRankData(noData);
      } else {
        setRankData(fakeContentDate);
      }
    } else if (start === -1) {
      setRankData(fakeContentDate.slice(0, end + 1));
    } else if (end === -1) {
      setRankData(fakeContentDate.slice(start));
    } else {
      setRankData(fakeContentDate.slice(start, end + 1));
    }
  }, [interval]);

  const option = {
    grid: {
      left: 10,
      right: 0,
      top: 60,
      bottom: 0,
      containLabel: true,
    },
    title: {
      text: '对话量趋势',
      textStyle: {
        fontSize: '14px',
        color: '#595959',
        fontWeight: 'normal',
      },
    },
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'shadow',
      },
    },
    xAxis: {
      type: 'category',
      data: rankDate.map((item) => item.date),
      boundaryGap: false,
    },
    yAxis: {
      type: 'value',
      axisLabel: {
        interval: 1,
        formatter: '{value}',
      },
    },
    series: [
      {
        type: 'line',
        smooth: true,
        lineStyle: {
          width: 2,
          color: '#4F96FF',
        },
        showSymbol: false,
        areaStyle: {
          color: '#C4E3FC',
        },
        emphasis: {
          focus: 'series',
        },
        data: rankDate.map((item) => item.value),
      },
    ],
  };

  return <ReactECharts option={option} style={{ width: '100%', height: '80%' }} />;
};

export default RankChart;
