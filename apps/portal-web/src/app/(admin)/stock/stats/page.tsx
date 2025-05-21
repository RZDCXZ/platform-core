import { notFound } from "next/navigation";

import { getPartnerByCurrentUser } from "@/app/(admin)/action";
import {
  getStats,
  listAllMfrs,
  listAllResellers,
  listAllSellers,
  listAllSeries,
} from "@/app/(admin)/stock/action";
import { toStatsQuery } from "@/app/(admin)/stock/stats/helper";
import { PageContainer } from "@/components/page-container";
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

  const { data: resellers = [] } = await listAllResellers();
  const { data: sellers = [] } = await listAllSellers();
  const { data: mfrs = [] } = await listAllMfrs();

  let stats: StockTimeline[] = [];
  let latestState: StockTimeline | undefined;
  const { data: series = [] } = await listAllSeries(partner.loginNsKey);

  if (series.length > 0) {
    const timeLineResp = await getStats(toStatsQuery(searchParams, series));
    stats = timeLineResp.data || [];
    latestState = stats.shift();
  }

  return (
    <PageContainer
      breadCrumbItems={[
        {
          label: "库存管理",
          path: routes.apps.stock.index.path,
        },
        {
          label: "概览",
          active: true,
        },
      ]}
      contentClassName="bg-[#F2F5F8] p-0!"
      title="库存状态概览"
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
        <div className="space-y-6">
          <StockStatsSearchBar />
          <StatsGrid />
        </div>
      </StockStatsProvider>
    </PageContainer>
  );
}
