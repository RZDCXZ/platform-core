import { useMemo } from "react";

import type { ApexOptions } from "apexcharts";
import ApexChart from "react-apexcharts";

import { cn } from "../../../helpers";

export interface DumbbellColumnChartProps {
  className?: string;
  primaryColor?: string;
  theme?: "light" | "dark";
  title?: string;
  labels?: string[];
  seriesData?: {
    x: string;
    y: [number, number];
  }[];
}

function DumbbellColumnChart({
  className,
  primaryColor = "#00BFFF",
  theme,
  labels,
  seriesData,
}: DumbbellColumnChartProps): JSX.Element {
  const chartOption = useMemo((): ApexOptions => {
    return {
      theme: {
        mode: theme,
      },
      xaxis: {
        tickPlacement: "on",
        title: {
          text: "Average Delivery Time (Days)",
          style: { fontWeight: "500" },
        },
      },
      yaxis: {
        min: 0,
        max: 10,
      },
      grid: {
        xaxis: {
          lines: {
            show: true,
          },
        },
        yaxis: {
          lines: {
            show: false,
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
        type: "rangeBar",
      },
      fill: {
        type: "gradient",
        gradient: {
          type: "vertical",
          gradientToColors: ["#FB6D48"],
          inverseColors: true,
          stops: [0, 100],
        },
      },
      plotOptions: {
        bar: {
          columnWidth: 3,
          isDumbbell: true,
          dumbbellColors: [[primaryColor, "#FB6D48"]],
        },
      },
      labels,
      legend: {
        show: true,
        showForSingleSeries: true,
        position: "bottom",
        horizontalAlign: "center",
        customLegendItems: labels,
        markers: {
          fillColors: [primaryColor, "#FB6D48"],
        },
      },
      series: [
        {
          data: seriesData || [],
        },
      ],
    };
  }, [theme, primaryColor, labels, seriesData]);

  return (
    <div className={cn("dumbbell-column-chart", className)}>
      <ApexChart
        height={380}
        options={chartOption}
        series={chartOption.series}
        type="rangeBar"
      />
    </div>
  );
}

export default DumbbellColumnChart;
