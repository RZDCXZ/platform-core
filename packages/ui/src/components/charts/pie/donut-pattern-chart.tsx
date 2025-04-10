import { useMemo } from "react";

import type { ApexOptions } from "apexcharts";
import ApexChart from "react-apexcharts";

import { cn } from "../../../helpers";

export interface DonutPatternChartProps {
  className?: string;
  theme?: "light" | "dark";
  dateSet?: number[];
  labels?: string[];
  colors?: string[];
  title?: string;
}

function DonutPatternChart({
  className,
  theme,
  dateSet = [],
  colors,
  labels,
  title,
}: DonutPatternChartProps): JSX.Element {
  const chartOption = useMemo((): ApexOptions => {
    return {
      chart: {
        toolbar: {
          show: false,
        },
        background: "transparent",
        dropShadow: {
          enabled: true,
          color: "#111",
          top: -1,
          left: 3,
          blur: 3,
          opacity: 0.2,
        },
      },
      theme: {
        mode: theme,
      },
      title: {
        text: title,
        style: { fontWeight: "500" },
        align: "right",
        offsetX: -24,
      },
      legend: {
        position: "right",
      },
      stroke: {
        show: true,
        width: 1,
        colors: [theme === "light" ? "#fff" : "#000"],
      },
      fill: {
        type: "pattern",
        pattern: {
          style: [
            "squares",
            "verticalLines",
            "slantedLines",
            "circles",
            "horizontalLines",
          ],
          width: 4,
          height: 4,
          strokeWidth: 1,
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
                formatter: (value) => `${value} Units`,
              },
              total: {
                show: true,
                color: "#FF4560",
                formatter: () =>
                  `${dateSet.reduce((acc, cur) => acc + cur, 0)} Units`,
              },
            },
          },
        },
      },
      tooltip: {
        enabled: true,
        y: {
          formatter: (value) => `${value} Units`,
        },
      },
      labels,
      colors,
      series: dateSet,
    };
  }, [theme, dateSet, colors, labels, title]);

  return (
    <div className={cn("donut-pattern-chart", className)}>
      <ApexChart
        height={380}
        options={chartOption}
        series={chartOption.series}
        type="donut"
      />
    </div>
  );
}

export default DonutPatternChart;
