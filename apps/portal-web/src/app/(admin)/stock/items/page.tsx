import { lodash } from "@repo/ts-utils/lodash";
import { notFound } from "next/navigation";

import { getPartnerByCurrentUser } from "@/app/(admin)/action";
import {
  listAllMfrs,
  listAllResellers,
  listAllSellers,
  listAllSeries,
  listStockItem,
} from "@/app/(admin)/stock/action";
import { PageContainer } from "@/components/page-container";
import type { Device } from "@/features/device";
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
  const { data: series = [] } = await listAllSeries(partner.loginNsKey);
  if (series.length > 0) {
    const deviceResp = await listStockItem(toQuery(searchParams, series));
    devices = deviceResp.data?.result || [];
    total = deviceResp.data?.total || 0;
  }

  const { data: resellers = [] } = await listAllResellers();
  const { data: sellers = [] } = await listAllSellers();
  const { data: mfrs = [] } = await listAllMfrs();
  return (
    <PageContainer
      breadCrumbItems={[
        {
          label: "库存管理",
          active: true,
        },
        {
          label: "库存明细",
          active: true,
        },
      ]}
      title="库存明细"
    >
      <StockItemProvider
        devices={devices}
        mfrs={mfrs}
        pageIndex={searchParams.pageIndex ? Number(searchParams.pageIndex) : 0}
        pageSize={searchParams.pageSize ? Number(searchParams.pageSize) : 10}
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
        <div className="space-y-6">
          <StockItemSearchBar />
          <StockItemTable />
        </div>
      </StockItemProvider>
    </PageContainer>
  );
}

export default StockItemListPage;
