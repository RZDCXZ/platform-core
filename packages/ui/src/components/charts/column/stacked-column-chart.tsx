import { useMemo } from "react";
import ApexChart from "react-apexcharts";

import { cn } from "../../../helpers";

import type { ApexOptions } from "apexcharts";

export interface StackedColumnChartProps {
  className?: string;
  theme?: "light" | "dark";
  xAxisLabels?: string[];
  xAxisTitle?: string;
  colors?: string[];
  seriesData?: {
    name: string;
    data: number[];
  }[];
}

function StackedColumnChart({
  className,
  theme,
  xAxisLabels = [],
  xAxisTitle = "",
  colors = [],
  seriesData = [],
}: StackedColumnChartProps): JSX.Element {
  const chartOption = useMemo(
    (): ApexOptions => ({
      theme: {
        mode: theme,
      },
      xaxis: {
        categories: xAxisLabels,
        title: {
          text: xAxisTitle,
          style: { fontWeight: "500" },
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
      chart: {
        toolbar: {
          show: true,
        },
        background: "transparent",
        stacked: true,
      },
      colors,
      fill: {
        type: "solid",
      },
      tooltip: {
        shared: true,
        intersect: false,
        inverseOrder: true,
      },
      plotOptions: {
        bar: {
          columnWidth: 40,
          borderRadius: 8,
          dataLabels: {
            total: {
              enabled: true,
              offsetY: -8,
              style: {
                color: "#FFA299",
              },
            },
          },
        },
      },
      series: seriesData,
    }),
    [theme, xAxisLabels, xAxisTitle, colors, seriesData],
  );
  return (
    <div className={cn("stacked-column-chart", className)}>
      <ApexChart
        height={380}
        options={chartOption}
        series={chartOption.series}
        type="bar"
      />
    </div>
  );
}

export default StackedColumnChart;
