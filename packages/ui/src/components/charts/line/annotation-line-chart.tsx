import { currencyHelper } from "@repo/ts-utils/currency";
import { useMemo } from "react";
import ApexChart from "react-apexcharts";

import { cn } from "../../../helpers";

import type { ApexOptions } from "apexcharts";

export interface AnnotationLineChartProps {
  className?: string;
  primaryColor?: string;
  theme?: "light" | "dark";
  xAxisLabels?: string[];
  seriesData?: number[];
  seriesName?: string;
  height?: number;
  annotations?: ApexOptions["annotations"];
  options?: Partial<ApexOptions>;
}

function AnnotationLineChart({
  className,
  primaryColor,
  theme,
  xAxisLabels = [],
  seriesData = [],
  seriesName,
  height = 380,
  annotations,
  options = {},
}: AnnotationLineChartProps): JSX.Element {
  const chartOption = useMemo((): ApexOptions => {
    const defaultOptions: ApexOptions = {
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
          text: seriesName,
          style: { fontWeight: "500" },
        },
      },
      yaxis: {
        labels: {
          formatter: (val) => `${val.toFixed(0)}K`,
        },
      },
      tooltip: {
        y: {
          formatter: (val) => `${currencyHelper.sign + val}K`,
        },
      },
      stroke: {
        curve: "smooth",
        width: 2,
      },
      colors: [primaryColor],
      series: [
        {
          name: seriesName,
          data: seriesData,
        },
      ],
    };

    if (annotations) {
      defaultOptions.annotations = annotations;
    }

    return {
      ...defaultOptions,
      ...options,
    };
  }, [
    theme,
    primaryColor,
    xAxisLabels,
    seriesData,
    seriesName,
    annotations,
    options,
  ]);

  return (
    <div className={cn("annotation-line-chart", className)}>
      <ApexChart
        height={height}
        options={chartOption}
        series={chartOption.series}
        type="line"
      />
    </div>
  );
}

export default AnnotationLineChart;
