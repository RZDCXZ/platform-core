import { useMemo } from "react";

import { currencyHelper } from "@repo/ts-utils/helpers";
import type { ApexOptions } from "apexcharts";
import ApexChart from "react-apexcharts";

import { cn } from "../../../helpers";

export interface AreaSplineChartProps {
  className?: string;
  colors?: string[];
  theme?: "light" | "dark";
  series: {
    name: string;
    data: number[];
  }[];
  xData: string[];
}

function AreaSplineChart({
  className,
  theme,
  colors,
  series,
  xData,
}: AreaSplineChartProps): JSX.Element {
  const chartOption = useMemo((): ApexOptions => {
    return {
      theme: {
        mode: theme,
      },
      xaxis: {
        categories: xData,
      },
      yaxis: {
        labels: {
          formatter(value) {
            return `${currencyHelper.sign + value}K`;
          },
        },
      },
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
      colors,
      fill: {
        type: "solid",
        opacity: 0.6,
      },
      stroke: {
        curve: "smooth",
        width: 2,
      },
      dataLabels: {
        enabled: false,
      },
      legend: {
        show: true,
        position: "top",
      },
      series,
    };
  }, [theme, colors, series, xData]);

  return (
    <div className={cn("area-spline-chart", className)}>
      <ApexChart
        height={380}
        options={chartOption}
        series={chartOption.series}
        type="area"
      />
    </div>
  );
}

export default AreaSplineChart;
