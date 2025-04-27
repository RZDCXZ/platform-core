import { useMemo } from "react";

import { currencyHelper } from "@repo/ts-utils/helpers";
import type { ApexOptions } from "apexcharts";
import ApexChart from "react-apexcharts";

import { cn } from "../../../helpers";

export interface LabelLineChartProps {
  className?: string;
  primaryColor?: string;
  theme?: "light" | "dark";
  seriseData?: {
    name: string;
    data: number[];
  }[];
  colors?: string[];
  xAxisLabels?: string[];
  title?: string;
}

function LabelLineChart({
  className,
  theme,
  seriseData = [],
  colors = [],
  xAxisLabels = [],
  title,
}: LabelLineChartProps): JSX.Element {
  const chartOption = useMemo((): ApexOptions => {
    return {
      chart: {
        toolbar: {
          show: true,
          tools: {
            download: true,
            zoom: false,
            zoomin: false,
            zoomout: false,
            pan: false,
            reset: false,
          },
        },
        background: "transparent",
      },
      theme: {
        mode: theme,
      },
      xaxis: {
        categories: xAxisLabels,
        title: {
          text: title,
          style: { fontWeight: "500" },
        },
      },
      yaxis: {
        labels: {
          formatter: (value) => `${(value / 100).toFixed(0)}K`,
          offsetX: -5,
        },
        min: 3000,
      },
      stroke: {
        curve: "smooth",
        width: 2,
      },
      dataLabels: {
        enabled: true,
        formatter: (value) => (Number(value) / 100).toFixed(0),
        background: {
          borderColor: theme === "light" ? "#fff" : "#000",
        },
      },
      tooltip: {
        y: {
          formatter: (value) =>
            `${currencyHelper.sign + (Number(value) / 100).toFixed(2)}K`,
        },
      },
      colors,
      series: seriseData,
    };
  }, [theme, seriseData, colors, xAxisLabels, title]);

  return (
    <div className={cn("label-line-chart", className)}>
      <ApexChart
        height={380}
        options={chartOption}
        series={chartOption.series}
        type="line"
      />
    </div>
  );
}

export default LabelLineChart;
