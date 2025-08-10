import { lodash } from "@repo/ts-utils/lodash";

import { getPartnerByCurrentUser } from "@/app/(admin)/action";
import { listDeviceSeriesByPolicy } from "@/app/(admin)/dcps/series/action";
import { PageTitle } from "@/components/page-title";
import type { ListDeviceSeriesByPolicyQuery } from "@/features/device-series";
import { parsePaginationParams } from "@/helpers/search";
import { routes } from "@/lib/route";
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
  scope: string[],
): ListDeviceSeriesByPolicyQuery => {
  const { limit, offset } = parsePaginationParams(searchParams);
  return {
    offset,
    limit,
    ...searchParams,
    scope,
  };
};

async function SeriesListPage(props: {
  searchParams: Promise<SearchParamsType>;
}) {
  const searchParams = await props.searchParams;
  const { data: partner } = await getPartnerByCurrentUser();

  const deviceSeriesResp = await listDeviceSeriesByPolicy(
    toQuery(searchParams, [partner?.id || ""]),
  );
  return (
    <div className="flex h-[calc(100vh-124px)] flex-col gap-y-6 overflow-hidden">
      <PageTitle
        breadCrumbItems={[
          {
            label: "数字内容企业自管理",
            path: routes.apps.dcps.index.path,
          },
          {
            label: "设备系列",
            active: true,
          },
        ]}
      />

      <SeriesProvider
        pageIndex={searchParams.pageIndex ? Number(searchParams.pageIndex) : 0}
        pageSize={searchParams.pageSize ? Number(searchParams.pageSize) : 20}
        series={deviceSeriesResp.data?.result || []}
        sorting={
          lodash.isArray(searchParams.sort)
            ? searchParams.sort[0]
            : searchParams.sort
        }
        total={deviceSeriesResp.data?.total || 0}
      >
        <div className="flex grow flex-col gap-y-6 overflow-hidden">
          <SeriesSearchBar />
          <SeriesTable />
        </div>
      </SeriesProvider>
    </div>
  );
}

export default SeriesListPage;
