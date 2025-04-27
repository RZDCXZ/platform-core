import { useMemo } from "react";

import type { ApexOptions } from "apexcharts";
import ApexChart from "react-apexcharts";

import { cn } from "../../../helpers";

export interface GradientDonutChartProps {
  className?: string;
  theme?: "light" | "dark";
  seriesData?: number[];
  colors?: string[];
  labels?: string[];
  title?: string;
}

function GradientDonutChart({
  className,
  theme,
  seriesData = [],
  colors,
  labels,
  title,
}: GradientDonutChartProps): JSX.Element {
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
      title: {
        text: title,
        style: { fontWeight: "500" },
        align: "right",
      },
      stroke: {
        show: true,
        width: 1,
        colors: [theme === "light" ? "#fff" : "#000"],
      },
      fill: {
        type: "gradient",
        gradient: {
          shade: theme,
          shadeIntensity: theme === "light" ? 0.4 : 0.25,
        },
      },
      plotOptions: {
        pie: {
          startAngle: -45,
          endAngle: 315,
          donut: {
            size: "60%",
            labels: {
              show: true,
              value: {
                formatter: (value) => `$${value}K`,
              },
              total: {
                show: true,
                color: "#FF4560",
                formatter: () =>
                  `$${seriesData.reduce((acc, cur) => acc + cur, 0)}K`,
              },
            },
          },
        },
      },
      tooltip: {
        enabled: true,
        y: {
          formatter: (value) => `$${value}K`,
        },
      },
      responsive: [
        {
          breakpoint: 480,
          options: {
            chart: {
              width: 200,
            },
            legend: {
              position: "bottom",
            },
          },
        },
      ],
      labels,
      colors,
      series: seriesData,
    };
  }, [theme, seriesData, colors, labels, title]);

  return (
    <div className={cn("gradient-donut-chart", className)}>
      <ApexChart
        height={380}
        options={chartOption}
        series={chartOption.series}
        type="donut"
      />
    </div>
  );
}

export default GradientDonutChart;
