import { lodash } from "@repo/ts-utils/lodash";

import { getPartnerByCurrentUser } from "@/app/(admin)/action";
import { listDeviceSeriesByPartner } from "@/app/(admin)/dcps/series/action";
import { PageContainer } from "@/components/page-container";
import type { ListDeviceSeriesQuery } from "@/features/device-series";
import { parsePaginationParams } from "@/helpers/search";
import type { SearchParamsType } from "@/types/search";

import { SeriesTable } from "./series-table";
import SeriesSearchBar from "./series.search";
import { SeriesProvider } from "./use-series";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "数字内容企业自管理 - Portal",
};

const toQuery = (
  searchParams: SearchParamsType,
  bu: string,
): ListDeviceSeriesQuery => {
  const { limit, offset } = parsePaginationParams(searchParams);
  return {
    offset,
    limit,
    ...searchParams,
    bu,
  };
};

async function SeriesListPage(props: {
  searchParams: Promise<SearchParamsType>;
}) {
  const searchParams = await props.searchParams;
  const { data: partner } = await getPartnerByCurrentUser();

  const deviceSeriesResp = await listDeviceSeriesByPartner(
    toQuery(searchParams, partner?.loginNsKey || ""),
  );
  return (
    <PageContainer
      breadCrumbItems={[
        {
          label: "数字内容企业自管理",
          active: true,
        },
        {
          label: "设备系列",
          active: true,
        },
      ]}
      title="Device Series 列表"
    >
      <SeriesProvider
        pageIndex={searchParams.pageIndex ? Number(searchParams.pageIndex) : 0}
        pageSize={searchParams.pageSize ? Number(searchParams.pageSize) : 10}
        series={deviceSeriesResp.data?.result || []}
        sorting={
          lodash.isArray(searchParams.sort)
            ? searchParams.sort[0]
            : searchParams.sort
        }
        total={deviceSeriesResp.data?.total || 0}
      >
        <div className="space-y-6 pt-4">
          <SeriesSearchBar />
          <SeriesTable />
        </div>
      </SeriesProvider>
    </PageContainer>
  );
}

export default SeriesListPage;
