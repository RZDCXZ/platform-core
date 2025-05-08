import { useMemo } from "react";
import ApexChart from "react-apexcharts";

import { cn } from "../../../helpers";

import type { ApexOptions } from "apexcharts";

export interface BarWithMarkerChartProps {
  className?: string;
  primaryColor?: string;
  theme?: "light" | "dark";
  dataSet: {
    y: number;
    goals: {
      name: string;
      value: number;
      strokeDashArray?: number;
    };
  }[];
}

export function BarWithMarkerChart({
  className,
  primaryColor,
  theme,
  dataSet,
}: BarWithMarkerChartProps): JSX.Element {
  const chartOption = useMemo((): ApexOptions => {
    const currentYear = new Date().getFullYear();
    const seriesWithGoals = dataSet.map((data, index) => ({
      ...data,
      x: (currentYear - index).toString(),
      goals: [
        {
          ...data.goals,
          strokeWidth: 6,
          strokeColor: "#EB6440",
        },
      ],
    }));
    return {
      theme: {
        mode: theme,
      },
      xaxis: {
        type: "numeric",
        title: {
          text: "(Million USD)",
          style: { fontWeight: "500" },
        },
        labels: {
          formatter: (value) => `${value}M`,
        },
      },
      tooltip: {
        y: {
          formatter: (value) => `${value}M`,
        },
      },
      grid: {
        show: false,
      },
      chart: {
        toolbar: {
          show: true,
        },
        background: "transparent",
      },
      colors: [primaryColor],
      fill: {
        type: "solid",
      },
      legend: {
        show: true,
        showForSingleSeries: true,
      },
      plotOptions: {
        bar: {
          horizontal: true,
          barHeight: 28,
        },
      },
      series: [
        {
          name: "Total Sales",
          data: seriesWithGoals,
        },
      ],
    };
  }, [theme, primaryColor, dataSet]);

  return (
    <div className={cn("bar-with-marker-chart", className)}>
      <ApexChart
        height={380}
        options={chartOption}
        series={chartOption.series}
        type="bar"
      />
    </div>
  );
}

export default BarWithMarkerChart;
