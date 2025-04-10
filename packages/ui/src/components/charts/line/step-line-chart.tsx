import { useMemo } from "react";

import type { ApexOptions } from "apexcharts";
import ApexChart from "react-apexcharts";

import { cn } from "../../../helpers";

export interface StepLineChartProps {
  className?: string;
  primaryColor?: string;
  theme?: "light" | "dark";
  xAxisLabels?: string[];
  title?: string;
  unit?: string;
  seriesData?: {
    name: string;
    data: number[];
  }[];
}

function StepLineChart({
  className,
  primaryColor,
  theme,
  xAxisLabels = [],
  title,
  unit,
  seriesData = [],
}: StepLineChartProps): JSX.Element {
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
      tooltip: {
        y: {
          formatter: (val) => `${val} ${unit}`,
        },
      },
      stroke: {
        curve: "stepline",
        width: 2,
      },
      colors: [primaryColor],
      series: seriesData,
    };
  }, [theme, primaryColor, xAxisLabels, title, unit, seriesData]);

  return (
    <div className={cn("step-line-chart", className)}>
      <ApexChart
        height={380}
        options={chartOption}
        series={chartOption.series}
        type="line"
      />
    </div>
  );
}

export default StepLineChart;
