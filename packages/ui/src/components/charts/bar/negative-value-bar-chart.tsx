import { useMemo } from "react";
import ApexChart from "react-apexcharts";

import { cn } from "../../../helpers";

import type { ApexOptions } from "apexcharts";

export interface NegativeValueBarChartProps {
  className?: string;
  theme?: "light" | "dark";
  colors?: string[];
  series: {
    name: string;
    data: number[];
  }[];
  xData: string[];
  title: string;
}

function NegativeValueBarChart({
  className,
  theme,
  colors,
  series,
  xData,
  title,
}: NegativeValueBarChartProps): JSX.Element {
  const chartOption = useMemo(
    (): ApexOptions => ({
      theme: {
        mode: theme,
      },
      xaxis: {
        categories: xData,
        title: {
          text: title,
          style: { fontWeight: "500" },
        },
        labels: {
          formatter: (value) => Math.abs(Number(value)).toString(),
        },
      },
      dataLabels: {
        formatter: (value) => Math.abs(Number(value)).toString(),
      },
      tooltip: {
        shared: false,
        y: {
          formatter: (val) => `${Math.abs(val).toString()} Reviews`,
        },
      },
      grid: {
        show: false,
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
      plotOptions: {
        bar: {
          horizontal: true,
          barHeight: 28,
        },
      },
      series,
    }),
    [theme, colors, series, xData, title],
  );

  return (
    <div className={cn("negative-value-bar-chart", className)}>
      <ApexChart
        height={380}
        options={chartOption}
        series={chartOption.series}
        type="bar"
      />
    </div>
  );
}

export default NegativeValueBarChart;
