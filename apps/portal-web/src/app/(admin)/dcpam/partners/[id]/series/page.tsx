import { lodash } from "@repo/ts-utils/lodash";

import {
  getPartnerScope,
  listAllDeviceSeriesWithPolicy,
} from "@/app/(admin)/dcpam/partners/[id]/series/action.ts";
import { SeriesTable } from "@/app/(admin)/dcpam/partners/[id]/series/series-table.tsx";
import SeriesSearchBar from "@/app/(admin)/dcpam/partners/[id]/series/series.search.tsx";
import { SeriesProvider } from "@/app/(admin)/dcpam/partners/[id]/series/use-series";
import { PageTitle } from "@/components/page-title";
import type { ListDeviceSeriesByPolicyQuery } from "@/features/device-series";
import { parsePaginationParams } from "@/helpers/search";
import { routes } from "@/lib/route";
import type { SearchParamsType } from "@/types/search";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "设备系列管理 - Portal",
};
const toQuery = (
  scope: string[],
  searchParams: SearchParamsType,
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
  params: Promise<Record<string, string>>;
  searchParams: Promise<SearchParamsType>;
}) {
  const searchParams = await props.searchParams;
  const params = await props.params;
  const { data: scope = "" } = await getPartnerScope(params.id);
  const seriesResp = await listAllDeviceSeriesWithPolicy(
    toQuery([params.id], searchParams),
  );
  return (
    <div className="flex h-[calc(100vh-124px)] flex-col gap-y-6 overflow-hidden">
      <PageTitle
        showBack={true}
        breadCrumbItems={[
          {
            label: "企业访问权限管理",
            path: routes.apps.dcpam.index.path,
          },
          {
            label: "企业列表",
            path: routes.apps.dcpam.index.path,
          },
          {
            label: "设备系列上下架",
            active: true,
          },
        ]}
      />
      <SeriesProvider
        deviceSeries={seriesResp.data?.result || []}
        pageIndex={searchParams.pageIndex ? Number(searchParams.pageIndex) : 0}
        pageSize={searchParams.pageSize ? Number(searchParams.pageSize) : 20}
        partnerId={params.id}
        scope={scope}
        sorting={
          lodash.isArray(searchParams.sort)
            ? searchParams.sort[0]
            : searchParams.sort
        }
        total={seriesResp.data?.total || 0}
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
