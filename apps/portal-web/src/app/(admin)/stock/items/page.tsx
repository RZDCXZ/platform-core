import { lodash } from "@repo/ts-utils/lodash";
import { notFound } from "next/navigation";

import { getPartnerByCurrentUser } from "@/app/(admin)/action";
import {
  listAllMfrs,
  listAllResellers,
  listAllSellers,
  listStockItem,
  listDeviceSeriesByPolicy,
} from "@/app/(admin)/stock/action";
import { PageTitle } from "@/components/page-title";
import type { Device } from "@/features/device";
import { routes } from "@/lib/route";
import type { SearchParamsType } from "@/types/search";

import { toQuery } from "./helper";
import { StockItemTable } from "./stock-item-table";
import StockItemSearchBar from "./stock-items.search";
import { StockItemProvider } from "./use-stock-item";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "库存管理 - Stock",
};

async function StockItemListPage(props: {
  searchParams: Promise<SearchParamsType>;
}) {
  const searchParams = await props.searchParams;
  const { data: partner } = await getPartnerByCurrentUser();
  if (!partner) {
    return notFound();
  }
  let devices: Device[] = [];
  let total = 0;

  const { data: series = [] } = await listDeviceSeriesByPolicy([
    partner.id || "",
  ]);

  if (series.length > 0) {
    const deviceResp = await listStockItem(toQuery(searchParams, series));
    devices = deviceResp.data?.result || [];
    total = deviceResp.data?.total || 0;
  }
  const { data: resellers = [] } = await listAllResellers();
  const { data: sellers = [] } = await listAllSellers();
  const { data: mfrs = [] } = await listAllMfrs();
  return (
    <div className="flex h-[calc(100vh-124px)] flex-col gap-y-6 overflow-hidden">
      <PageTitle
        breadCrumbItems={[
          {
            label: "库存管理",
            path: routes.apps.stock.index.path,
          },
          {
            label: "库存明细",
            active: true,
          },
        ]}
      />
      <StockItemProvider
        devices={devices}
        mfrs={mfrs}
        pageIndex={searchParams.pageIndex ? Number(searchParams.pageIndex) : 0}
        pageSize={searchParams.pageSize ? Number(searchParams.pageSize) : 20}
        resellers={resellers}
        sellers={sellers}
        series={series}
        sorting={
          lodash.isArray(searchParams.sort)
            ? searchParams.sort[0]
            : searchParams.sort
        }
        total={total}
      >
        <div className="flex grow flex-col gap-y-6 overflow-hidden">
          <StockItemSearchBar />
          <StockItemTable />
        </div>
      </StockItemProvider>
    </div>
  );
}

export default StockItemListPage;
