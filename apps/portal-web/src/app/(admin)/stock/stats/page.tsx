import { notFound } from "next/navigation";

import { ContentContainer } from "@/app/(admin)/(layout)/slots/content-container";
import { getPartnerByCurrentUser } from "@/app/(admin)/action";
import {
  getStats,
  listDeviceSeriesByPolicy,
  listMfrsByPolicy,
  listResellersByPolicy,
  listSellersByPolicy,
} from "@/app/(admin)/stock/action";
import { toStatsQuery } from "@/app/(admin)/stock/stats/helper";
import dayjs from "@/dayjs-config";
import type { StockTimeline } from "@/features/stock";
import { routes } from "@/lib/route";
import type { SearchParamsType } from "@/types/search";

import StatsGrid from "./stats-grid";
import StockStatsSearchBar from "./stock-stats.search";
import { StockStatsProvider } from "./use-stock-stats";

export const dynamic = "force-dynamic";

export default async function StockStatsPage(props: {
  searchParams: Promise<SearchParamsType>;
}) {
  const searchParams = await props.searchParams;
  const { data: partner } = await getPartnerByCurrentUser();
  if (!partner) {
    return notFound();
  }

  let stats: StockTimeline[] = [];
  let latestState: StockTimeline | undefined;
  const { data: series = [] } = await listDeviceSeriesByPolicy([
    partner.id || "",
  ]);
  const { data: resellers = [] } = await listResellersByPolicy([
    partner.id || "",
  ]);
  const { data: sellers = [] } = await listSellersByPolicy([
    partner.id || "",
  ]);
  const { data: mfrs = [] } = await listMfrsByPolicy([
    partner.id || "",
  ]);

  if (series.length > 0 && sellers.length > 0 && mfrs.length > 0) {
    const timeLineResp = await getStats(toStatsQuery(searchParams, series, sellers, mfrs));
    stats = timeLineResp.data || [];
    latestState = stats.shift();
  }

  return (
    <ContentContainer
      pageTitle={{
        breadCrumbItems: [
          {
            label: "库存管理",
            path: routes.apps.stock.index.path,
          },
          {
            label: "概览",
            active: true,
          },
        ],
      }}
    >
      <StockStatsProvider
        latestState={latestState}
        mfrs={mfrs}
        resellers={resellers}
        sellers={sellers}
        series={series}
        stats={stats.sort(
          (a, b) => dayjs(a.cutoffTime).unix() - dayjs(b.cutoffTime).unix(),
        )}
      >
        <StockStatsSearchBar />
        <StatsGrid />
      </StockStatsProvider>
    </ContentContainer>
  );
}
