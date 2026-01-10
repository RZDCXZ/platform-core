import { isArray } from "lodash";
import { Metadata } from "next";

import { ContentContainer } from "@/app/(admin)/(layout)/slots/content-container";
import { listFirmwares } from "@/features/firmware";
import { ListSeriesQuery, listSeries } from "@/features/series";
import { parsePaginationParams } from "@/helpers/search";
import { routes } from "@/lib/route";
import { SearchParamsType } from "@/types/search";

import { SeriesSearchBar } from "./series-search";
import { SeriesTable } from "./series-table";
import { SeriesProvider } from "./use-series";

export const metadata: Metadata = {
  title: "企业访问权限管理 - 设备系列编号管理 - Portal",
};

const toQuery = (searchParams: SearchParamsType): ListSeriesQuery => {
  const { limit, offset } = parsePaginationParams(searchParams);
  return {
    ...searchParams,
    limit,
    offset,
    sort: "-createAt",
  };
};

export default async function Page(props: {
  searchParams: Promise<SearchParamsType>;
}) {
  const searchParams = await props.searchParams;
  const { result: series, total } = await listSeries(toQuery(searchParams));
  const { result: firmwares } = await listFirmwares({
    limit: 1000,
    count: false,
  });
  return (
    <ContentContainer
      className="overflow-hidden"
      pageTitle={{
        breadCrumbItems: [
          {
            label: "企业访问权限管理",
            path: routes.apps.dcpam.index.path,
          },
          {
            label: "设备系列编号管理",
            active: true,
          },
        ],
      }}
    >
      <SeriesProvider
        series={series}
        firmwares={firmwares}
        total={total}
        pageIndex={searchParams.pageIndex ? Number(searchParams.pageIndex) : 0}
        pageSize={searchParams.pageSize ? Number(searchParams.pageSize) : 20}
        sorting={
          isArray(searchParams.sort) ? searchParams.sort[0] : searchParams.sort
        }
      >
        <SeriesSearchBar />
        <SeriesTable />
      </SeriesProvider>
    </ContentContainer>
  );
}

