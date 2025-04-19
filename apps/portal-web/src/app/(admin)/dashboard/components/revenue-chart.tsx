import { useMemo } from "react";

import {
  convertToFixed,
  currencyHelper,
  formatted,
} from "@repo/ts-utils/helpers";
import type { ApexOptions } from "apexcharts";
// eslint-disable-next-line import/default -- 模板遗留问题，暂时忽略
import ApexChart from "react-apexcharts";

import { useEcommerceDashboard } from "@/app/(admin)/dashboard/use-ecommerce-dashboard";
import { useGlobalContext } from "@/contexts/global";

function DashboardRevenueChart() {
  const { state } = useGlobalContext();
  const { overviewStat, overviewDuration } = useEcommerceDashboard();

  const options: ApexOptions = useMemo(() => {
    return {
      theme: {
        mode: state.theme.mode,
      },
      chart: {
        height: 380,
        type: "bar",
        stacked: true,
        background: "transparent",
        toolbar: {
          show: false,
        },
      },

      plotOptions: {
        bar: {
          borderRadius: 8,
          borderRadiusApplication: "end",
          borderRadiusWhenStacked: "last",
          colors: {
            backgroundBarColors: ["rgba(127,127,127,0.06)"],
            backgroundBarRadius: 4,
          },
          columnWidth: "50%",
          barHeight: "100%",
        },
      },
      dataLabels: {
        enabled: false,
      },
      colors: ["#3e60d5", "#3ed5b9"],
      legend: {
        show: true,
        horizontalAlign: "center",
        offsetX: 0,
        offsetY: 6,
      },
      series: [
        {
          name: "Orders",
          data: overviewStat.series.map((r) => r.orders),
        },
        {
          name: "Revenue",
          data: overviewStat.series.map((r) => r.revenues),
        },
      ],
      xaxis: {
        categories: overviewStat.series.map((r) => r.date),
        axisBorder: {
          show: false,
        },
        axisTicks: {
          show: false,
        },
        labels: {
          formatter: (val) => {
            return formatted(new Date(val), {
              format:
                // eslint-disable-next-line no-nested-ternary -- 模板遗留问题，暂时忽略
                overviewDuration === "day"
                  ? "DD MMM"
                  : overviewDuration === "month"
                    ? "MMM YY"
                    : "YYYY",
            });
          },
        },
      },
      yaxis: {
        axisBorder: {
          show: false,
        },
        axisTicks: {
          show: false,
        },
        labels: {
          show: false,
          formatter(val, e) {
            if (e) {
              // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access -- 模板遗留问题，暂时忽略
              if (e.seriesIndex === 0) {
                return val.toString();
              }
              return `${currencyHelper.sign + convertToFixed(val)}K`;
            }
            return val.toString();
          },
        },
      },

      tooltip: {
        enabled: true,
        shared: true,
        intersect: false,
      },
      grid: {
        show: false,
      },
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- 模板遗留问题，暂时忽略
  }, [overviewStat, state.theme]);

  return (
    <ApexChart
      height={280}
      options={options}
      series={options.series}
      type="bar"
    />
  );
}

export { DashboardRevenueChart };
