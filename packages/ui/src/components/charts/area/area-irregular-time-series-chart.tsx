import { addDays } from "@repo/ts-utils/helpers";
import { useMemo } from "react";
import ApexChart from "react-apexcharts";

import type { ApexOptions } from "apexcharts";

const getDatePlusDays = (date: Date, days: number) =>
  addDays(days, new Date(date));

export interface AreaIrregularTimeSeriesChartProps {
  className?: string;
  colors?: string[];
  theme?: "light" | "dark";
  series?: {
    name: string;
    data: { x: number; y: number }[];
  }[];
  startDate?: Date;
  endDate?: Date;
}

function AreaIrregularTimeSeriesChart({
  className,
  theme,
  series,
  startDate,
  endDate,
  colors,
}: AreaIrregularTimeSeriesChartProps): JSX.Element {
  const chartOption = useMemo<ApexOptions>(
    (): ApexOptions => ({
      theme: { mode: theme },
      chart: {
        stacked: false,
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
      xaxis: {
        type: "datetime",
        min: startDate?.getTime(),
        max: endDate?.getTime(),
        labels: {
          datetimeUTC: false,
        },
      },
      yaxis: {
        min: 30,
      },
      tooltip: {
        x: {
          format: "dd MMM yyyy",
        },
        y: {
          formatter: (value) => `${value} points`,
        },
      },
      colors,
      fill: {
        type: "gradient",
        gradient: {
          shade: theme,
          shadeIntensity: 1,
          opacityFrom: 0.8,
          opacityTo: 0.05,
          stops: [0, 100],
        },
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
        position: "bottom",
        offsetY: 6,
      },
      annotations: {
        yaxis: [
          {
            y: 50,
            borderColor: "#82A0D8",
            label: {
              text: "Support",
              style: {
                color: "#fff",
                background: "#5356FF",
              },
            },
          },
        ],
        xaxis: [
          {
            x: startDate && getDatePlusDays(startDate, 18).getTime(),
            borderColor: "#82A0D8",
            label: {
              text: "Rally",
              style: {
                color: "#fff",
                background: "#5356FF",
              },
            },
          },
        ],
      },
      series,
    }),
    [theme, series, startDate, endDate, colors],
  );

  return (
    <div className={className}>
      <ApexChart
        height={380}
        options={chartOption}
        series={chartOption.series}
        type="area"
      />
    </div>
  );
}

export default AreaIrregularTimeSeriesChart;
