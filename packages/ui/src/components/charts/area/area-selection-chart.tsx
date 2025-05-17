"use client";

import { minusDays, minusMonths } from "@repo/ts-utils/helpers";
import { useMemo } from "react";
import ApexChart from "react-apexcharts";

import { cn } from "../../../helpers";

import type { ApexOptions } from "apexcharts";

const generateDataSeriesBetweenTwoDates = (records: number[]) => {
  const startingDate = minusMonths(5);
  let currentIndex = 0;
  const data = [];

  while (startingDate <= new Date()) {
    data.push({
      x: startingDate.getTime(),
      y: records[currentIndex],
    });
    startingDate.setDate(startingDate.getDate() + 1);
    currentIndex++;
  }

  return data;
};

export interface AreaSelectionChartProps {
  theme: "light" | "dark"; // "light" | "dark"
  primaryColor: string; //
  className?: string;
  seriesDataRecords?: number[];
}

function AreaSelectionChart({
  theme,
  primaryColor,
  className,
  seriesDataRecords = [],
}: AreaSelectionChartProps): JSX.Element {
  const chartOption = useMemo(
    (): {
      resultChart: ApexOptions;
      targetChart: ApexOptions;
    } => ({
      resultChart: {
        theme: {
          mode: theme,
        },
        series: [
          {
            name: "Visitors",
            data: generateDataSeriesBetweenTwoDates(seriesDataRecords),
          },
        ],
        chart: {
          id: "result-chart",
          background: "transparent",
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
        },
        colors: [primaryColor],
        stroke: {
          width: 2,
          curve: "smooth",
        },
        dataLabels: {
          enabled: false,
        },
        fill: {
          opacity: 0.6,
          type: "solid",
        },
        xaxis: {
          type: "datetime",
        },
      },
      targetChart: {
        series: [
          {
            name: "Visitors",
            data: generateDataSeriesBetweenTwoDates(seriesDataRecords),
          },
        ],
        theme: {
          mode: theme,
        },
        chart: {
          background: "transparent",
          toolbar: {
            show: true,
            tools: {
              download: true,
              selection: true,
              zoom: false,
              zoomin: false,
              zoomout: false,
              pan: false,
              reset: false,
            },
            autoSelected: "selection",
          },
          brush: {
            enabled: true,
            target: "result-chart",
          },
          selection: {
            enabled: true,
            fill: {
              color: primaryColor,
              opacity: 0.3,
            },
            stroke: {
              width: 2,
              color: primaryColor,
              opacity: 0.8,
              dashArray: 3,
            },
            xaxis: {
              min: minusDays(15).getTime(),
              max: new Date().getTime(),
            },
          },
        },
        colors: [primaryColor],
        dataLabels: {
          enabled: false,
        },
        stroke: {
          width: 2,
          curve: "smooth",
        },
        fill: {
          opacity: 0.6,
          type: "solid",
        },
        xaxis: {
          type: "datetime",
        },
        yaxis: {
          title: {
            text: "Website Traffic",
            style: {
              fontWeight: "500",
              fontSize: "12px",
            },
          },
        },
      },
    }),
    [theme, primaryColor, seriesDataRecords],
  );

  return (
    <div className={cn("area-selection-chart", className)}>
      <div className="ui-w-full">
        <ApexChart
          height={190}
          options={chartOption.resultChart}
          series={chartOption.resultChart.series}
          type="area"
        />
        <ApexChart
          height={190}
          options={chartOption.targetChart}
          series={chartOption.targetChart.series}
          type="area"
        />
      </div>
    </div>
  );
}

export default AreaSelectionChart;
