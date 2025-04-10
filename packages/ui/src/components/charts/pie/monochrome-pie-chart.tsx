import { useMemo } from "react";

import type { ApexOptions } from "apexcharts";
import ApexChart from "react-apexcharts";

import { cn } from "../../../helpers";

export interface MonochromePieChartProps {
  className?: string;
  theme?: "light" | "dark";
  title?: string;
  labels?: string[];
  colors?: string[];
  seriesData?: number[];
}

function MonochromePieChart({
  className,
  theme,
  labels,
  colors,
  seriesData,
  title,
}: MonochromePieChartProps): JSX.Element {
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
                  `$${seriesData?.reduce((acc, cur) => acc + cur, 0)}K`,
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
  }, [theme, title, labels, colors, seriesData]);

  return (
    <div className={cn("monochrome-pie-chart", className)}>
      <ApexChart
        height={380}
        options={chartOption}
        series={chartOption.series}
        type="donut"
      />
    </div>
  );
}

export default MonochromePieChart;
