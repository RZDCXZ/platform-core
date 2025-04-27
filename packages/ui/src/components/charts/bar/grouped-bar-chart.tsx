import { useMemo } from "react";

import type { ApexOptions } from "apexcharts";
import ApexChart from "react-apexcharts";

import { cn } from "../../../helpers";

export interface GroupedBarChartProps {
  className?: string;
  colors?: string[];
  theme?: "light" | "dark";
  series?: {
    name: string;
    data: number[];
  }[];
}

function GroupedBarChart({
  className,
  theme,
  colors,
  series,
}: GroupedBarChartProps): JSX.Element {
  const chartOption = useMemo((): ApexOptions => {
    return {
      theme: {
        mode: theme,
      },
      xaxis: {
        categories: ["Atlas", "Phoenix", "Zenith", "Forge"],
        title: {
          text: "Expense Breakdown",
          style: { fontWeight: "500" },
        },
        labels: {
          formatter: (value) => `${value}K`,
        },
      },
      grid: {
        show: false,
      },
      stroke: {
        show: true,
        width: 1,
        colors: [theme === "light" ? "#fff" : "#000"],
      },
      tooltip: {
        shared: true,
        intersect: false,
        y: {
          formatter: (value) => `${value}K`,
        },
      },
      chart: {
        toolbar: {
          show: true,
        },
        background: "transparent",
      },
      colors,
      fill: {
        type: "solid",
      },
      plotOptions: {
        bar: {
          horizontal: true,
          barHeight: 14,
        },
      },
      series,
    };
  }, [theme, colors, series]);

  return (
    <div className={cn("grouped-bar-chart", className)}>
      <ApexChart
        height={380}
        options={chartOption}
        series={chartOption.series}
        type="bar"
      />
    </div>
  );
}

export default GroupedBarChart;
