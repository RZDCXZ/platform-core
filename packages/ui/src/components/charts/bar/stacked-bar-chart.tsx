import { useMemo } from "react";

import type { ApexOptions } from "apexcharts";
import ApexChart from "react-apexcharts";

import { cn } from "../../../helpers";

export interface StackedBarChartProps {
  className?: string;
  theme?: "light" | "dark";
  series: ApexOptions["series"];
  colors?: string[];
  xData?: string[];
  title?: string;
}

function StackedBarChart({
  className,
  theme,
  series,
  colors,
  xData,
  title,
}: StackedBarChartProps): JSX.Element {
  const chartOption = useMemo((): ApexOptions => {
    return {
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
          formatter: (value) => `${value}%`,
        },
      },
      grid: {
        show: false,
      },
      yaxis: {},
      tooltip: {
        shared: true,
        intersect: false,
        y: {
          formatter: (value) => `${value}%`,
        },
      },
      chart: {
        toolbar: {
          show: true,
        },
        background: "transparent",
        stacked: true,
        stackType: "100%",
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
    };
  }, [theme, series, colors, title, xData]);

  return (
    <div className={cn("stacked-bar-chart", className)}>
      <ApexChart
        height={380}
        options={chartOption}
        series={chartOption.series}
        type="bar"
      />
    </div>
  );
}

export default StackedBarChart;
