import { useMemo, useState } from "react";

import { toggleItem } from "@repo/ts-utils/helpers";
import type { ApexOptions } from "apexcharts";
import ApexChart from "react-apexcharts";

import { cn } from "../../../helpers";

export interface DynamicLoadingColumnChartProps {
  className?: string;
  theme?: "light" | "dark";
  yearLabels?: number[];
  colors?: string[];
  dynamicData?: number[][];
  xAxisName?: string;
  data?: number[];
  dynamicXAxisLabels?: string[];
  dynamicXAxisName?: string;
}

function DynamicLoadingColumnChart({
  className,
  theme,
  yearLabels = [],
  colors = [],
  dynamicData = [],
  xAxisName = "Year",
  data = [],
  dynamicXAxisLabels = [],
  dynamicXAxisName = "Quarterly Production",
}: DynamicLoadingColumnChartProps): JSX.Element {
  const [selectedIndexList, setSelectedIndexList] = useState<number[]>([]);

  const seriesOptions = useMemo(
    () => ({
      labels: yearLabels,
      colors,
      data: dynamicData,
    }),
    [yearLabels, colors, dynamicData],
  );

  const dynamicSeries = useMemo<ApexAxisChartSeries>(() => {
    return selectedIndexList.map((value) => {
      return {
        name: seriesOptions.labels[value].toString(),
        color: seriesOptions.colors[value],
        data: seriesOptions.data[value],
      };
    });
  }, [
    selectedIndexList,
    seriesOptions.labels,
    seriesOptions.colors,
    seriesOptions.data,
  ]);

  const chartOption = useMemo((): ApexOptions => {
    return {
      theme: {
        mode: theme,
      },
      xaxis: {
        categories: seriesOptions.labels,
        title: {
          text: xAxisName,
          style: { fontWeight: "500" },
          offsetY: 15,
        },
      },
      yaxis: {
        labels: {
          show: false,
        },
      },
      legend: {
        show: false,
      },
      dataLabels: {
        enabled: true,
        offsetX: 10,
        formatter: (_, opts) => {
          // eslint-disable-next-line -- 模板遗留问题
          return opts.w.globals.labels[opts.dataPointIndex];
        },
      },
      states: {
        normal: {
          filter: {
            type: "desaturate",
          },
        },
      },
      tooltip: {
        x: {
          show: false,
        },
        y: {
          title: {
            formatter: () => "",
          },
          formatter: (val) => {
            return `${val.toString()} Units`;
          },
        },
      },
      grid: {
        show: false,
      },
      stroke: {
        show: true,
        width: 1,
        colors: [theme === "light" ? "#fff" : "#000"],
      },
      chart: {
        toolbar: {
          show: true,
        },
        background: "transparent",
        stacked: true,
        events: {
          dataPointSelection: (_e, _chart, options) => {
            setSelectedIndexList((prev) =>
              // eslint-disable-next-line -- 模板遗留问题
              toggleItem(prev, options.dataPointIndex),
            );
          },
        },
      },
      colors: seriesOptions.colors,
      fill: {
        type: "solid",
      },
      plotOptions: {
        bar: {
          distributed: true,
          horizontal: true,
          dataLabels: {
            position: "bottom",
          },
        },
      },
      series: [
        {
          data,
        },
      ],
    };
  }, [theme, data, seriesOptions.colors, seriesOptions.labels, xAxisName]);

  const dynamicOption = useMemo(
    (): ApexOptions => {
      return {
        theme: {
          mode: theme,
        },
        xaxis: {
          categories: dynamicXAxisLabels,
          title: {
            text: dynamicXAxisName,
            style: { fontWeight: "500" },
          },
        },
        grid: {
          show: false,
        },
        stroke: {
          show: true,
          width: 1,
          colors: [theme === "light" ? "#fff" : "#000"],
        },
        chart: {
          toolbar: {
            show: true,
          },
          background: "transparent",
          stacked: true,
        },
        yaxis: {
          max: (max) => Math.ceil((max + Math.ceil(max / 10)) / 500) * 500,
        },
        fill: {
          type: "solid",
        },
        plotOptions: {
          bar: {
            columnWidth: 30,
            borderRadius: 6,
            dataLabels: {
              total: {
                enabled: true,
                offsetY: -1,
                style: {
                  color: "#FFA299",
                },
              },
            },
          },
        },
        tooltip: {
          y: {
            formatter: (val) => `${val} Units`,
          },
        },
        legend: {
          show: false,
        },
        series: dynamicSeries,
      };
    },
    // eslint-disable-next-line -- 模板遗留问题
    [
      theme,
      dynamicSeries,
      dynamicXAxisLabels,
      dynamicXAxisName,
      selectedIndexList,
    ],
  );

  return (
    <div className={cn("dynamic-loading-column-chart", className)}>
      <div className="ui-flex ui-w-full">
        <div className="ui-flex-1">
          <ApexChart
            height={380}
            options={chartOption}
            series={chartOption.series}
            type="bar"
          />
        </div>
        {dynamicOption.series && dynamicOption.series.length > 0 ? (
          <div className="ui-flex-1">
            <ApexChart
              height={380}
              options={dynamicOption}
              series={dynamicOption.series}
              type="bar"
              width="100%"
            />
          </div>
        ) : null}
      </div>
    </div>
  );
}

export default DynamicLoadingColumnChart;
