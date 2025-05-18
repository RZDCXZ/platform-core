"use client";

import { convertToCurrency, currencyHelper } from "@repo/ts-utils/helpers";
import dynamic from "next/dynamic";

import { useEcommerceDashboard } from "@/app/(admin)/dashboard/use-ecommerce-dashboard";
import { LoadingEffect } from "@/components/loading-effect";
import { Card, CardContent } from "@/components/ui/card";

const Chart = dynamic(
  () => import("./revenue-chart").then((d) => d.DashboardRevenueChart),
  {
    ssr: false,
    loading: () => <LoadingEffect className="mx-4 mb-4" height={280} />,
  },
);

function DashboardRevenueStatistic() {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars -- 暂时忽略
  const { setOverviewDuration, overviewDuration, overviewStat } =
    useEcommerceDashboard();

  return (
    <Card className="bg-base-100">
      <CardContent className="px-0 pb-0">
        <div className="px-6">
          <div className="flex items-center justify-between">
            <span className="font-medium">Revenue Statistics</span>
            {/* <Tabs size="sm" variant="boxed">
              <Tab
                active={overviewDuration === "day"}
                onClick={() => {
                  setOverviewDuration("day");
                }}
              >
                Day
              </Tab>
              <Tab
                active={overviewDuration === "month"}
                onClick={() => {
                  setOverviewDuration("month");
                }}
              >
                Month
              </Tab>
              <Tab
                active={overviewDuration === "year"}
                onClick={() => {
                  setOverviewDuration("year");
                }}
              >
                Year
              </Tab>
            </Tabs> */}
          </div>
          <div className="mt-2 flex items-center gap-3">
            <span className="text-4xl/none font-semibold">
              {currencyHelper.sign}
              {convertToCurrency(overviewStat.amount)}K
            </span>
            <span className="text-success text-sm font-medium">
              +{overviewStat.percent}%
            </span>
          </div>
          <span className="text-base-content/70 text-sm">
            Total income in this {overviewDuration}
          </span>
        </div>
        <div className="overflow-hidden rounded-xl">
          <Chart />
        </div>
      </CardContent>
    </Card>
  );
}

export { DashboardRevenueStatistic };
