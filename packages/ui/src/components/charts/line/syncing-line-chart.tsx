import { currencyHelper } from "@repo/ts-utils/currency";
import { useMemo } from "react";
import ApexChart from "react-apexcharts";

import { cn } from "../../../helpers";

import type { ApexOptions } from "apexcharts";

export interface SyncingLineChartProps {
  className?: string;
  primaryColor?: string;
  theme?: "light" | "dark";
  totalOrders?: number[];
  averageOrderValue?: number[];
  xAxisValues?: number[];
  xAxisMax?: number;
  unit?: string;
}

function SyncingLineChart({
  className,
  primaryColor,
  theme,
  totalOrders = [],
  averageOrderValue = [],
  xAxisValues,
  xAxisMax,
  unit,
}: SyncingLineChartProps): JSX.Element {
  const chartOption = useMemo((): {
    order: ApexOptions;
    order_revenue: ApexOptions;
    order_average: ApexOptions;
  } => {
    const xAxisOption: ApexOptions["xaxis"] = {
      type: "datetime",
      categories: xAxisValues,
      max: xAxisMax,
    };

    return {
      order: {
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
          id: "order-placed",
          group: "order",
        },
        theme: {
          mode: theme,
        },
        xaxis: xAxisOption,
        stroke: {
          width: 2,
        },
        series: [
          {
            color: primaryColor,
            name: "Orders",
            data: totalOrders,
          },
        ],
      },
      order_revenue: {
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
          id: "order-revenue",
          group: "order",
        },
        theme: {
          mode: theme,
        },
        xaxis: xAxisOption,
        yaxis: {
          labels: {
            formatter: (val) => (val / 1000).toFixed(0) + unit,
          },
        },
        tooltip: {
          y: {
            formatter: (val) =>
              currencyHelper.sign + (val / 1000).toFixed(2) + unit,
          },
        },
        stroke: {
          width: 2,
        },
        series: [
          {
            color: "#FFC700",
            name: "Revenue",
            data: totalOrders.map((cur, index) =>
              Number((cur * averageOrderValue[index]).toFixed(2)),
            ),
          },
        ],
      },
      order_average: {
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
          id: "order-average",
          group: "order",
        },
        theme: {
          mode: theme,
        },
        xaxis: xAxisOption,
        yaxis: {
          labels: {
            formatter: (val) => val.toFixed(0),
          },
        },
        tooltip: {
          y: {
            formatter: (val) => currencyHelper.sign + val,
          },
        },
        stroke: {
          width: 2,
        },
        series: [
          {
            color: "#FFAD84",
            name: "Average",
            data: averageOrderValue,
          },
        ],
      },
    };
  }, [
    theme,
    primaryColor,
    totalOrders,
    averageOrderValue,
    unit,
    xAxisValues,
    xAxisMax,
  ]);

  return (
    <div className={cn("syncing-line-chart", className)}>
      <div>
        <ApexChart
          height={120}
          options={chartOption.order}
          series={chartOption.order.series}
          type="line"
        />
        <ApexChart
          height={120}
          options={chartOption.order_revenue}
          series={chartOption.order_revenue.series}
          type="line"
        />
        <ApexChart
          height={120}
          options={chartOption.order_average}
          series={chartOption.order_average.series}
          type="line"
        />
      </div>
    </div>
  );
}

export default SyncingLineChart;
