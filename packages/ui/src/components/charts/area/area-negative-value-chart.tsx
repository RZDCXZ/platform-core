import { useMemo } from "react";

import { currencyHelper } from "@repo/ts-utils/helpers";
import type { ApexOptions } from "apexcharts";
import ApexChart from "react-apexcharts";

export interface AreaNegativeValueChartProps {
  className?: string;
  theme?: "light" | "dark";
  negativeDataValues: Record<string, number[]>;
  colors?: string[];
}

function AreaNegativeValueChart({
  className,
  colors,
  theme,
  negativeDataValues,
}: AreaNegativeValueChartProps): JSX.Element {
  const chartOptions = useMemo((): ApexOptions => {
    return {
      theme: {
        mode: theme,
      },
      xaxis: {
        categories: Array.from(
          { length: 10 },
          (_, index) => new Date().getFullYear() - index - 1,
        ).reverse(),
      },
      yaxis: {
        labels: {
          formatter(value) {
            return `${
              (value < 0 ? "-" : "") + currencyHelper.sign + Math.abs(value)
            }K`;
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
      },
      colors,
      fill: {
        type: "solid",
        opacity: 0.6,
      },
      stroke: {
        curve: "smooth",
        width: 1,
      },
      dataLabels: {
        enabled: false,
      },
      legend: {
        show: true,
        position: "top",
      },
      series: Object.keys(negativeDataValues).map((key) => {
        return {
          name: key,
          data: negativeDataValues[key],
        };
      }),
    };
  }, [theme, negativeDataValues, colors]);

  return (
    <div className={className}>
      <ApexChart
        height={380}
        options={chartOptions}
        series={chartOptions.series}
        type="area"
      />
    </div>
  );
}

export default AreaNegativeValueChart;
