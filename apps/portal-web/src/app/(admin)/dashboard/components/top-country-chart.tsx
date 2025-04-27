"use client";

import { useMemo } from "react";

import type { ApexOptions } from "apexcharts";
// eslint-disable-next-line import/default -- 模板遗留问题，暂时忽略
import ApexChart from "react-apexcharts";

import { useEcommerceDashboard } from "@/app/(admin)/dashboard/use-ecommerce-dashboard";
import { useGlobalContext } from "@/contexts/global";

function DashboardTopCountryChart() {
  const { state } = useGlobalContext();
  const { topCountries } = useEcommerceDashboard();
  const options = useMemo<ApexOptions>(() => {
    return {
      theme: {
        mode: state.theme.mode,
      },
      chart: {
        height: 380,
        type: "bar",
        parentHeightOffset: 0,
        background: "transparent",
        toolbar: {
          show: false,
        },
      },
      plotOptions: {
        bar: {
          horizontal: true,
          borderRadius: 4,
          distributed: true,
          borderRadiusApplication: "end",
        },
      },
      dataLabels: {
        enabled: true,
        textAnchor: "start",
        style: {
          colors: ["#fff"],
        },
        formatter(val, opt) {
          // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access, @typescript-eslint/restrict-template-expressions -- 模板遗留问题，暂时忽略
          return `${opt.w.globals.labels[opt.dataPointIndex]}:  ${val}`;
        },
        offsetX: -10,
        dropShadow: {
          enabled: false,
        },
      },
      series: [
        {
          data: topCountries.map((country) => country.orders),
        },
      ],
      legend: {
        show: false,
      },
      stroke: {
        width: 0,
        colors: ["#fff"],
      },
      xaxis: {
        categories: topCountries.map((country) => country.name),
      },
      yaxis: {
        labels: {
          show: false,
        },
      },
      grid: {
        borderColor: "transparent",
        padding: {
          top: -16,
        },
      },

      tooltip: {
        theme: "dark",
        x: {
          show: false,
        },
        y: {
          formatter: (val: number) => `${val}%`,
          title: {
            formatter: () => "",
          },
        },
      },
      colors: [
        "#3e60d5",
        "#47ad77",
        "#fa5c7c",
        "#6c757d",
        "#39afd1",
        "#2b908f",
        "#ffbc00",
        "#90ee7e",
        "#f48024",
        "#212730",
      ],
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- 模板遗留问题，暂时忽略
  }, [state.theme]);

  return (
    <ApexChart
      height={290}
      options={options}
      series={options.series}
      type="bar"
    />
  );
}

export { DashboardTopCountryChart };
