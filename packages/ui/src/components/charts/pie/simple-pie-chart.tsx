import { useMemo } from "react";

import type { ApexOptions } from "apexcharts";
import ApexChart from "react-apexcharts";

import { cn } from "../../../helpers";

export interface SimplePieChartProps {
  className?: string;
  theme?: "light" | "dark";
  seriesData?: number[];
  labels?: string[];
  title?: string;
  colors?: string[];
}

function SimplePieChart({
  className,
  theme,
  title,
  colors,
  seriesData = [],
  labels,
}: SimplePieChartProps): JSX.Element {
  const chartOption = useMemo((): ApexOptions => {
    return {
      chart: {
        toolbar: {
          show: false,
        },
        background: "transparent",
      },
      theme: {
        mode: theme,
      },
      stroke: {
        show: true,
        width: 1,
        colors: [theme === "light" ? "#fff" : "#000"],
      },
      title: {
        text: title,
        style: { fontWeight: "500" },
        align: "right",
      },
      tooltip: {
        enabled: true,
        y: {
          formatter: (value) => `${value} Visitors`,
        },
      },
      labels,
      colors,
      series: seriesData,
    };
  }, [theme, title, colors, seriesData, labels]);

  return (
    <div className={cn("simple-pie-chart", className)}>
      <ApexChart
        height={380}
        options={chartOption}
        series={chartOption.series}
        type="pie"
      />
    </div>
  );
}

export default SimplePieChart;
