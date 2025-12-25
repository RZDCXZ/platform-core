import { isArray } from "lodash";
import { notFound } from "next/navigation";

import { ContentContainer } from "@/app/(admin)/(layout)/slots/content-container";
import { getPartnerByCurrentUser } from "@/app/(admin)/action";
import {
  listDeviceSeriesByPolicy,
  listMfrsByPolicy,
  listResellersByPolicy,
  listSellersByPolicy,
  listStockItem,
} from "@/app/(admin)/stock/action";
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
    const deviceResp = await listStockItem(toQuery(searchParams, series, sellers, mfrs));
    devices = deviceResp.data?.result || [];
    total = deviceResp.data?.total || 0;
  }
  return (
    <ContentContainer
      className="overflow-hidden"
      pageTitle={{
        breadCrumbItems: [
          {
            label: "库存管理",
            path: routes.apps.stock.index.path,
          },
          {
            label: "库存明细",
            active: true,
          },
        ],
      }}
    >
      <StockItemProvider
        devices={devices}
        mfrs={mfrs}
        pageIndex={searchParams.pageIndex ? Number(searchParams.pageIndex) : 0}
        pageSize={searchParams.pageSize ? Number(searchParams.pageSize) : 20}
        resellers={resellers}
        sellers={sellers}
        series={series}
        sorting={
          isArray(searchParams.sort) ? searchParams.sort[0] : searchParams.sort
        }
        total={total}
      >
        <StockItemSearchBar />
        <StockItemTable />
      </StockItemProvider>
    </ContentContainer>
  );
}

export default StockItemListPage;
