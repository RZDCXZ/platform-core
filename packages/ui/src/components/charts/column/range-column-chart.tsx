import { useMemo } from "react";

import type { ApexOptions } from "apexcharts";
import ApexChart from "react-apexcharts";

import { cn } from "../../../helpers";

export interface RangeColumnChartProps {
  className?: string;
  theme?: "light" | "dark";
  xAxisLabel?: string[];
  yAxisUsers?: number[][];
  yAxisPremiumSubscriber?: number[][];
  colors?: string[];
}

function RangeColumnChart({
  className,
  theme,
  xAxisLabel = [],
  yAxisUsers = [],
  yAxisPremiumSubscriber = [],
  colors = [],
}: RangeColumnChartProps): JSX.Element {
  const chartOption = useMemo((): ApexOptions => {
    return {
      theme: {
        mode: theme,
      },
      xaxis: {
        title: {
          text: "Customer Churn Rate (%)",
          style: { fontWeight: "500" },
        },
      },
      yaxis: {
        min: 0,
      },
      tooltip: {
        y: {
          formatter: (val) => `${val}%`,
        },
      },
      legend: {
        position: "top",
      },
      grid: {
        show: false,
      },
      stroke: {
        show: true,
        width: 1,
        colors: [theme === "light" ? "#fff" : "#000"],
      },
      chart: {
        toolbar: {
          show: true,
        },
        type: "rangeBar",
        background: "transparent",
      },
      colors,
      fill: {
        type: "solid",
      },
      plotOptions: {
        bar: {
          columnWidth: 40,
        },
      },
      dataLabels: {
        enabled: true,
        formatter: (_val, opts) => {
          // eslint-disable-next-line -- 模板遗留问题
          const dataValue =
            // eslint-disable-next-line -- 模板遗留问题
            opts.w.config.series[opts.seriesIndex].data[opts.dataPointIndex].y;
          // eslint-disable-next-line -- 模板遗留问题
          return `${dataValue[1] - dataValue[0]}%`;
        },
      },
      series: [
        {
          name: "User",
          data: xAxisLabel.map((label, index) => ({
            x: label,
            y: yAxisUsers[index],
          })),
        },
        {
          name: "Premium Subscriber",
          data: xAxisLabel.map((label, index) => ({
            x: label,
            y: yAxisPremiumSubscriber[index],
          })),
        },
      ],
    };
  }, [theme, xAxisLabel, yAxisUsers, yAxisPremiumSubscriber, colors]);

  return (
    <div className={cn("range-column-chart", className)}>
      <ApexChart
        height={380}
        options={chartOption}
        series={chartOption.series}
        type="rangeBar"
      />
    </div>
  );
}

export default RangeColumnChart;
